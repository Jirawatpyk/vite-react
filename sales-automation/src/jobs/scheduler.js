import cron from 'node-cron';
import workflow from '../services/workflow.js';
import logger from '../utils/logger.js';
import config from '../config/index.js';

class Scheduler {
  constructor() {
    this.jobs = [];
  }

  /**
   * Start all scheduled jobs
   */
  start() {
    logger.info('🚀 Starting scheduler...');

    // Job 1: Check for new customers every X minutes
    const newCustomerInterval = `*/${config.app.checkIntervalMinutes} * * * *`;
    const newCustomerJob = cron.schedule(newCustomerInterval, async () => {
      logger.info('⏰ Running scheduled job: Check for new customers');
      try {
        await workflow.processUnprocessedCustomers();
      } catch (error) {
        logger.error('❌ Error in new customer job:', error);
      }
    });

    this.jobs.push({
      name: 'Check for new customers',
      schedule: newCustomerInterval,
      job: newCustomerJob,
    });

    logger.info(`✅ Scheduled: Check for new customers every ${config.app.checkIntervalMinutes} minute(s)`);

    // Job 2: Check for follow-ups every day at 9:00 AM
    const followUpJob = cron.schedule('0 9 * * *', async () => {
      logger.info('⏰ Running scheduled job: Process follow-ups');
      try {
        await workflow.processFollowUps();
      } catch (error) {
        logger.error('❌ Error in follow-up job:', error);
      }
    }, {
      timezone: config.app.timezone,
    });

    this.jobs.push({
      name: 'Process daily follow-ups',
      schedule: '0 9 * * * (9:00 AM)',
      job: followUpJob,
    });

    logger.info('✅ Scheduled: Process follow-ups daily at 9:00 AM');

    // Job 3: Health check every hour
    const healthCheckJob = cron.schedule('0 * * * *', () => {
      logger.info('💚 Health check: System is running');
      logger.info(`Active jobs: ${this.jobs.length}`);
    });

    this.jobs.push({
      name: 'Health check',
      schedule: '0 * * * * (Every hour)',
      job: healthCheckJob,
    });

    logger.info('✅ Scheduled: Health check every hour');

    logger.info(`\n✅ All ${this.jobs.length} scheduled jobs started successfully!\n`);
    this.printSchedule();
  }

  /**
   * Stop all scheduled jobs
   */
  stop() {
    logger.info('🛑 Stopping all scheduled jobs...');
    this.jobs.forEach(({ name, job }) => {
      job.stop();
      logger.info(`✅ Stopped: ${name}`);
    });
    logger.info('✅ All jobs stopped');
  }

  /**
   * Print current schedule
   */
  printSchedule() {
    logger.info('📅 Current Schedule:');
    logger.info('━'.repeat(80));
    this.jobs.forEach(({ name, schedule }, index) => {
      logger.info(`${index + 1}. ${name}`);
      logger.info(`   Schedule: ${schedule}`);
      logger.info('');
    });
    logger.info('━'.repeat(80));
  }

  /**
   * Run a manual check for new customers
   */
  async runNewCustomerCheck() {
    logger.info('🔧 Manual run: Check for new customers');
    try {
      const result = await workflow.processUnprocessedCustomers();
      logger.info('✅ Manual check completed:', result);
      return result;
    } catch (error) {
      logger.error('❌ Manual check failed:', error);
      throw error;
    }
  }

  /**
   * Run a manual follow-up check
   */
  async runFollowUpCheck() {
    logger.info('🔧 Manual run: Process follow-ups');
    try {
      const result = await workflow.processFollowUps();
      logger.info('✅ Manual follow-up check completed:', result);
      return result;
    } catch (error) {
      logger.error('❌ Manual follow-up check failed:', error);
      throw error;
    }
  }
}

export default new Scheduler();
