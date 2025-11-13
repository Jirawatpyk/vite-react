#!/usr/bin/env node

/**
 * Test utility for Sales Automation System
 * ใช้สำหรับทดสอบการเชื่อมต่อและการทำงานของแต่ละ service
 */

import readline from 'readline';
import logger from './src/utils/logger.js';
import config from './src/config/index.js';
import googleSheets from './src/services/googleSheets.js';
import lineNotify from './src/services/lineNotify.js';
import chatgpt from './src/services/chatgpt.js';
import gmail from './src/services/gmail.js';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║           🧪 Sales Automation System - Test Suite            ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
`);

async function testGoogleSheets() {
  console.log('\n📊 Testing Google Sheets Connection...');
  console.log('━'.repeat(80));

  try {
    await googleSheets.initialize();
    console.log('✅ Google Sheets initialized');

    const rows = await googleSheets.getRows('Sheet1!A1:J10');
    console.log(`✅ Successfully fetched ${rows.length} rows`);

    const unprocessed = await googleSheets.getUnprocessedCustomers();
    console.log(`✅ Found ${unprocessed.length} unprocessed customer(s)`);

    return true;
  } catch (error) {
    console.error('❌ Google Sheets test failed:', error.message);
    return false;
  }
}

async function testLINE() {
  console.log('\n📱 Testing LINE OA Connection...');
  console.log('━'.repeat(80));

  try {
    const testMessage = `🧪 Test Message\n\nThis is a test from Sales Automation System\n\nTimestamp: ${new Date().toLocaleString('th-TH')}`;

    await lineNotify.notifyText(testMessage);
    console.log('✅ LINE notification sent successfully');
    console.log('   Check your LINE app to confirm');

    return true;
  } catch (error) {
    console.error('❌ LINE test failed:', error.message);
    return false;
  }
}

async function testChatGPT() {
  console.log('\n🤖 Testing ChatGPT API...');
  console.log('━'.repeat(80));

  try {
    const testCustomer = {
      name: 'John Doe',
      email: 'john@example.com',
      company: 'Test Company',
      interest: 'Product Demo',
      budget: '10,000 - 50,000 บาท',
      notes: 'Interested in enterprise plan',
    };

    console.log('Generating welcome email...');
    const welcomeEmail = await chatgpt.generateWelcomeEmail(testCustomer);
    console.log('✅ Welcome email generated');
    console.log(`   Subject: ${welcomeEmail.subject}`);
    console.log(`   Body length: ${welcomeEmail.body.length} characters`);

    console.log('\nGenerating follow-up email...');
    const followUpEmail = await chatgpt.generateFollowUpEmail(testCustomer);
    console.log('✅ Follow-up email generated');
    console.log(`   Subject: ${followUpEmail.subject}`);
    console.log(`   Body length: ${followUpEmail.body.length} characters`);

    return true;
  } catch (error) {
    console.error('❌ ChatGPT test failed:', error.message);
    console.log('⚠️  Will use fallback templates');
    return false;
  }
}

async function testGmail() {
  console.log('\n📧 Testing Gmail Connection...');
  console.log('━'.repeat(80));

  try {
    await gmail.initialize();
    console.log('✅ Gmail initialized');

    const sendTest = await question('Do you want to send a test email? (y/n): ');

    if (sendTest.toLowerCase() === 'y') {
      const testEmail = await question('Enter test email address: ');

      await gmail.sendTestEmail(testEmail);
      console.log('✅ Test email sent successfully');
      console.log('   Check your inbox to confirm');
    } else {
      console.log('ℹ️  Skipping email send test');
    }

    return true;
  } catch (error) {
    console.error('❌ Gmail test failed:', error.message);
    return false;
  }
}

async function testFullWorkflow() {
  console.log('\n🚀 Testing Full Workflow...');
  console.log('━'.repeat(80));

  const confirm = await question(
    'This will process any unprocessed customers in Google Sheets. Continue? (y/n): '
  );

  if (confirm.toLowerCase() !== 'y') {
    console.log('ℹ️  Workflow test cancelled');
    return false;
  }

  try {
    const workflow = (await import('./src/services/workflow.js')).default;

    console.log('Checking for unprocessed customers...');
    const result = await workflow.processUnprocessedCustomers();

    console.log(`\n📊 Results:`);
    console.log(`   Total: ${result.total}`);
    console.log(`   Successful: ${result.successful}`);
    console.log(`   Failed: ${result.failed}`);

    return result.total > 0;
  } catch (error) {
    console.error('❌ Workflow test failed:', error.message);
    return false;
  }
}

async function runTests() {
  const tests = [
    { name: 'Google Sheets', fn: testGoogleSheets, required: true },
    { name: 'LINE OA', fn: testLINE, required: false },
    { name: 'ChatGPT', fn: testChatGPT, required: false },
    { name: 'Gmail', fn: testGmail, required: true },
  ];

  const results = {
    passed: 0,
    failed: 0,
    skipped: 0,
  };

  console.log('\n🧪 Starting Tests...\n');

  for (const test of tests) {
    const runTest = await question(`Run ${test.name} test? (y/n): `);

    if (runTest.toLowerCase() !== 'y') {
      console.log(`⏭️  Skipping ${test.name} test\n`);
      results.skipped++;
      continue;
    }

    const passed = await test.fn();

    if (passed) {
      results.passed++;
    } else {
      results.failed++;
      if (test.required) {
        console.log(`\n❌ Required test failed: ${test.name}`);
        console.log('   Please fix the configuration before proceeding\n');
        break;
      }
    }

    console.log('');
  }

  // Summary
  console.log('\n═'.repeat(80));
  console.log('📊 Test Summary');
  console.log('═'.repeat(80));
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`⏭️  Skipped: ${results.skipped}`);
  console.log('═'.repeat(80));

  // Full workflow test
  if (results.failed === 0) {
    console.log('\n✅ All tests passed!');

    const runWorkflow = await question('\nRun full workflow test? (y/n): ');
    if (runWorkflow.toLowerCase() === 'y') {
      await testFullWorkflow();
    }
  } else {
    console.log('\n⚠️  Some tests failed. Please fix issues before running the system.');
  }

  rl.close();
}

// Configuration check
console.log('\n⚙️  Configuration Check:');
console.log('━'.repeat(80));
console.log(`Environment: ${config.app.nodeEnv}`);
console.log(`Check Interval: ${config.app.checkIntervalMinutes} minute(s)`);
console.log(`Follow-up Days: ${config.followUp.days} days`);
console.log(`Company Name: ${config.followUp.companyName}`);
console.log('━'.repeat(80));

const proceed = await question('\nProceed with tests? (y/n): ');

if (proceed.toLowerCase() === 'y') {
  await runTests();
} else {
  console.log('\nTests cancelled. Goodbye!');
  rl.close();
}
