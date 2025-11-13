import nodemailer from 'nodemailer';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import config from '../config/index.js';
import logger from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class GmailService {
  constructor() {
    this.transporter = null;
    this.initialized = false;
  }

  /**
   * Initialize Gmail transporter
   */
  async initialize() {
    try {
      this.transporter = nodemailer.createTransport({
        host: config.gmail.smtpHost,
        port: config.gmail.smtpPort,
        secure: false, // true for 465, false for other ports
        auth: {
          user: config.gmail.user,
          pass: config.gmail.appPassword,
        },
      });

      // Verify connection
      await this.transporter.verify();
      this.initialized = true;
      logger.info('✅ Gmail service initialized successfully');
    } catch (error) {
      logger.error('❌ Failed to initialize Gmail service:', error);
      throw error;
    }
  }

  /**
   * Send email with optional attachments
   * @param {Object} options - Email options
   * @param {string} options.to - Recipient email
   * @param {string} options.subject - Email subject
   * @param {string} options.html - HTML body
   * @param {Array<string>} [options.attachments] - Array of file paths
   * @returns {Promise<boolean>}
   */
  async sendEmail({ to, subject, html, attachments = [] }) {
    try {
      if (!this.initialized) {
        await this.initialize();
      }

      const mailOptions = {
        from: `${config.followUp.companyName} <${config.gmail.user}>`,
        to,
        subject,
        html,
      };

      // Add attachments if provided
      if (attachments && attachments.length > 0) {
        mailOptions.attachments = [];

        for (const filePath of attachments) {
          try {
            const fullPath = path.isAbsolute(filePath)
              ? filePath
              : path.join(__dirname, '../../', filePath);

            // Check if file exists
            await fs.access(fullPath);

            mailOptions.attachments.push({
              filename: path.basename(fullPath),
              path: fullPath,
            });
          } catch (error) {
            logger.warn(`⚠️ Attachment not found: ${filePath}`);
          }
        }
      }

      const info = await this.transporter.sendMail(mailOptions);
      logger.info(`✅ Email sent successfully to ${to} (Message ID: ${info.messageId})`);

      return true;
    } catch (error) {
      logger.error(`❌ Failed to send email to ${to}:`, error);
      throw error;
    }
  }

  /**
   * Send welcome email to new customer
   * @param {Object} customer - Customer data
   * @param {Object} emailContent - Email content from ChatGPT
   * @returns {Promise<boolean>}
   */
  async sendWelcomeEmail(customer, emailContent) {
    try {
      return await this.sendEmail({
        to: customer.email,
        subject: emailContent.subject,
        html: emailContent.body,
        attachments: [config.followUp.brochurePath],
      });
    } catch (error) {
      logger.error('❌ Failed to send welcome email:', error);
      throw error;
    }
  }

  /**
   * Send follow-up email to customer
   * @param {Object} customer - Customer data
   * @param {Object} emailContent - Email content from ChatGPT
   * @returns {Promise<boolean>}
   */
  async sendFollowUpEmail(customer, emailContent) {
    try {
      return await this.sendEmail({
        to: customer.email,
        subject: emailContent.subject,
        html: emailContent.body,
        attachments: [], // Usually no attachment for follow-up
      });
    } catch (error) {
      logger.error('❌ Failed to send follow-up email:', error);
      throw error;
    }
  }

  /**
   * Send test email
   * @param {string} to - Test recipient email
   * @returns {Promise<boolean>}
   */
  async sendTestEmail(to) {
    try {
      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #27ACB2;">🎉 Test Email</h2>
          <p>This is a test email from the Sales Automation System.</p>
          <p>If you received this email, the email service is configured correctly!</p>
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px;">
            <p><strong>${config.followUp.companyName}</strong></p>
            <p>Sent at: ${new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' })}</p>
          </div>
        </div>
      `;

      return await this.sendEmail({
        to,
        subject: '✅ Test Email - Sales Automation System',
        html,
      });
    } catch (error) {
      logger.error('❌ Failed to send test email:', error);
      throw error;
    }
  }

  /**
   * Send error notification email to admin
   * @param {string} errorMessage - Error message
   * @param {Object} [customer] - Customer data if available
   * @returns {Promise<boolean>}
   */
  async sendErrorNotification(errorMessage, customer = null) {
    try {
      let html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #e74c3c;">⚠️ Error Notification</h2>
          <p>An error occurred in the Sales Automation System:</p>
          <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <pre style="white-space: pre-wrap; word-wrap: break-word;">${errorMessage}</pre>
          </div>
      `;

      if (customer) {
        html += `
          <h3>Customer Information:</h3>
          <ul>
            <li>Name: ${customer.name}</li>
            <li>Email: ${customer.email}</li>
            <li>Company: ${customer.company || 'N/A'}</li>
          </ul>
        `;
      }

      html += `
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px;">
            <p>Timestamp: ${new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' })}</p>
          </div>
        </div>
      `;

      return await this.sendEmail({
        to: config.gmail.user, // Send to admin
        subject: '⚠️ Sales Automation System - Error Alert',
        html,
      });
    } catch (error) {
      logger.error('❌ Failed to send error notification email:', error);
      return false; // Don't throw to prevent infinite loop
    }
  }
}

export default new GmailService();
