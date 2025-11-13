#!/usr/bin/env node

import scheduler from './jobs/scheduler.js';
import logger from './utils/logger.js';
import config from './config/index.js';
import googleSheets from './services/googleSheets.js';
import gmail from './services/gmail.js';

// ASCII Art Banner
const banner = `
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║       🚀 Sales Automation System - Product Grade 🚀          ║
║                                                               ║
║           Automatic Customer Lead Processing                 ║
║         Google Forms → Sheets → Email → LINE OA              ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
`;

/**
 * Initialize and start the application
 */
async function start() {
  try {
    console.log(banner);
    logger.info('🚀 Starting Sales Automation System...');
    logger.info('━'.repeat(80));

    // Display configuration
    logger.info('⚙️ Configuration:');
    logger.info(`   Environment: ${config.app.nodeEnv}`);
    logger.info(`   Check Interval: Every ${config.app.checkIntervalMinutes} minute(s)`);
    logger.info(`   Follow-up Days: ${config.followUp.days} days`);
    logger.info(`   Timezone: ${config.app.timezone}`);
    logger.info(`   Company: ${config.followUp.companyName}`);
    logger.info('━'.repeat(80));

    // Initialize services
    logger.info('🔧 Initializing services...');

    // Initialize Google Sheets
    await googleSheets.initialize();

    // Initialize Gmail
    await gmail.initialize();

    logger.info('✅ All services initialized successfully');
    logger.info('━'.repeat(80));

    // Start scheduler
    scheduler.start();

    // Run initial check
    logger.info('🔍 Running initial check for new customers...');
    await scheduler.runNewCustomerCheck();

    logger.info('━'.repeat(80));
    logger.info('✅ Sales Automation System is now running!');
    logger.info('   Press Ctrl+C to stop');
    logger.info('━'.repeat(80));

  } catch (error) {
    logger.error('❌ Failed to start application:', error);
    process.exit(1);
  }
}

/**
 * Graceful shutdown
 */
function shutdown() {
  logger.info('\n━'.repeat(80));
  logger.info('🛑 Shutting down Sales Automation System...');

  try {
    scheduler.stop();
    logger.info('✅ Application stopped gracefully');
    logger.info('━'.repeat(80));
    process.exit(0);
  } catch (error) {
    logger.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
}

// Handle process signals
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('❌ Uncaught Exception:', error);
  shutdown();
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

// Start the application
start();
