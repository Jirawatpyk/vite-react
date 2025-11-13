import { addDays, format } from 'date-fns';
import googleSheets from './googleSheets.js';
import lineNotify from './lineNotify.js';
import chatgpt from './chatgpt.js';
import gmail from './gmail.js';
import logger from '../utils/logger.js';
import config from '../config/index.js';

class WorkflowService {
  /**
   * Process a new customer lead
   * @param {Object} customer - Customer data
   * @returns {Promise<Object>} - Workflow result
   */
  async processNewCustomer(customer) {
    const result = {
      success: false,
      customer,
      results: {
        lineNotified: false,
        emailSent: false,
        error: null,
      },
    };

    try {
      logger.info(`🚀 Processing new customer: ${customer.name} (${customer.email})`);

      // Step 1: Generate personalized email content using ChatGPT
      logger.info('📝 Generating personalized welcome email...');
      const emailContent = await chatgpt.generateWelcomeEmail(customer);

      // Step 2: Send welcome email with brochure
      logger.info('📧 Sending welcome email with brochure...');
      await gmail.sendWelcomeEmail(customer, emailContent);
      result.results.emailSent = true;

      // Step 3: Send LINE notification to team
      logger.info('📱 Sending LINE notification to team...');
      await lineNotify.notifyNewCustomer(customer);
      result.results.lineNotified = true;

      // Step 4: Calculate follow-up date
      const followUpDate = format(
        addDays(new Date(), config.followUp.days),
        'yyyy-MM-dd'
      );

      // Step 5: Mark as processed in Google Sheets
      logger.info('✅ Marking customer as processed in Google Sheets...');
      await googleSheets.markAsProcessed(customer.rowIndex, followUpDate);

      // Step 6: Add success note to Google Sheets
      await googleSheets.addNote(
        customer.rowIndex,
        `Welcome email sent. Follow-up scheduled for ${followUpDate}`
      );

      // Step 7: Notify follow-up scheduled
      await lineNotify.notifyFollowUpScheduled(customer, followUpDate);

      result.success = true;
      logger.info(`✅ Successfully processed customer: ${customer.name}`);

      return result;
    } catch (error) {
      logger.error(`❌ Failed to process customer ${customer.name}:`, error);
      result.results.error = error.message;

      // Send error notifications
      try {
        await lineNotify.notifyError(
          `Failed to process ${customer.name}: ${error.message}`,
          customer
        );
        await gmail.sendErrorNotification(error.message, customer);
      } catch (notifyError) {
        logger.error('❌ Failed to send error notifications:', notifyError);
      }

      // Add error note to Google Sheets
      try {
        await googleSheets.addNote(
          customer.rowIndex,
          `ERROR: ${error.message}`
        );
      } catch (noteError) {
        logger.error('❌ Failed to add error note to Google Sheets:', noteError);
      }

      throw error;
    }
  }

  /**
   * Process follow-up for a customer
   * @param {Object} customer - Customer data
   * @returns {Promise<Object>} - Workflow result
   */
  async processFollowUp(customer) {
    const result = {
      success: false,
      customer,
      results: {
        emailSent: false,
        error: null,
      },
    };

    try {
      logger.info(`🔄 Processing follow-up for: ${customer.name} (${customer.email})`);

      // Step 1: Generate personalized follow-up email content
      logger.info('📝 Generating personalized follow-up email...');
      const emailContent = await chatgpt.generateFollowUpEmail(customer);

      // Step 2: Send follow-up email
      logger.info('📧 Sending follow-up email...');
      await gmail.sendFollowUpEmail(customer, emailContent);
      result.results.emailSent = true;

      // Step 3: Add note to Google Sheets
      await googleSheets.addNote(
        customer.rowIndex,
        'Follow-up email sent automatically'
      );

      // Step 4: Notify team via LINE
      await lineNotify.notifyText(
        `✅ ส่งอีเมล Follow-up ให้ ${customer.name} (${customer.email}) เรียบร้อยแล้ว`
      );

      result.success = true;
      logger.info(`✅ Successfully sent follow-up to: ${customer.name}`);

      return result;
    } catch (error) {
      logger.error(`❌ Failed to process follow-up for ${customer.name}:`, error);
      result.results.error = error.message;

      // Send error notifications
      try {
        await lineNotify.notifyError(
          `Failed to send follow-up to ${customer.name}: ${error.message}`,
          customer
        );
      } catch (notifyError) {
        logger.error('❌ Failed to send error notification:', notifyError);
      }

      throw error;
    }
  }

  /**
   * Process all unprocessed customers
   * @returns {Promise<Object>} - Processing summary
   */
  async processUnprocessedCustomers() {
    try {
      logger.info('🔍 Checking for unprocessed customers...');

      const customers = await googleSheets.getUnprocessedCustomers();

      if (customers.length === 0) {
        logger.info('ℹ️ No unprocessed customers found');
        return {
          total: 0,
          successful: 0,
          failed: 0,
          results: [],
        };
      }

      logger.info(`📊 Found ${customers.length} unprocessed customer(s). Processing...`);

      const results = [];
      let successful = 0;
      let failed = 0;

      for (const customer of customers) {
        try {
          const result = await this.processNewCustomer(customer);
          results.push(result);
          successful++;

          // Add delay between processing to avoid rate limits
          await this.delay(2000); // 2 seconds delay
        } catch (error) {
          logger.error(`❌ Failed to process ${customer.name}:`, error);
          results.push({
            success: false,
            customer,
            error: error.message,
          });
          failed++;
        }
      }

      const summary = {
        total: customers.length,
        successful,
        failed,
        results,
      };

      logger.info(
        `✅ Processing complete: ${successful}/${customers.length} successful, ${failed} failed`
      );

      return summary;
    } catch (error) {
      logger.error('❌ Failed to process unprocessed customers:', error);
      throw error;
    }
  }

  /**
   * Process all customers due for follow-up
   * @returns {Promise<Object>} - Processing summary
   */
  async processFollowUps() {
    try {
      logger.info('🔍 Checking for follow-up customers...');

      const customers = await googleSheets.getFollowUpCustomers();

      if (customers.length === 0) {
        logger.info('ℹ️ No customers due for follow-up today');
        return {
          total: 0,
          successful: 0,
          failed: 0,
          results: [],
        };
      }

      logger.info(`📊 Found ${customers.length} customer(s) for follow-up. Processing...`);

      const results = [];
      let successful = 0;
      let failed = 0;

      for (const customer of customers) {
        try {
          const result = await this.processFollowUp(customer);
          results.push(result);
          successful++;

          // Add delay between processing to avoid rate limits
          await this.delay(2000); // 2 seconds delay
        } catch (error) {
          logger.error(`❌ Failed to process follow-up for ${customer.name}:`, error);
          results.push({
            success: false,
            customer,
            error: error.message,
          });
          failed++;
        }
      }

      const summary = {
        total: customers.length,
        successful,
        failed,
        results,
      };

      logger.info(
        `✅ Follow-up processing complete: ${successful}/${customers.length} successful, ${failed} failed`
      );

      return summary;
    } catch (error) {
      logger.error('❌ Failed to process follow-ups:', error);
      throw error;
    }
  }

  /**
   * Utility function to add delay
   * @param {number} ms - Milliseconds to delay
   * @returns {Promise}
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export default new WorkflowService();
