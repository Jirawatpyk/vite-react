import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../.env') });

const config = {
  // Google Sheets
  googleSheet: {
    sheetId: process.env.GOOGLE_SHEET_ID,
    serviceAccountEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    privateKey: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  },

  // LINE OA
  line: {
    channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
    notifyGroupId: process.env.LINE_NOTIFY_GROUP_ID,
  },

  // OpenAI
  openai: {
    apiKey: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
  },

  // Gmail
  gmail: {
    user: process.env.GMAIL_USER,
    appPassword: process.env.GMAIL_APP_PASSWORD,
    smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
    smtpPort: parseInt(process.env.SMTP_PORT) || 587,
  },

  // Application
  app: {
    nodeEnv: process.env.NODE_ENV || 'development',
    checkIntervalMinutes: parseInt(process.env.CHECK_INTERVAL_MINUTES) || 1,
    timezone: process.env.TIMEZONE || 'Asia/Bangkok',
  },

  // Follow-up
  followUp: {
    days: parseInt(process.env.FOLLOW_UP_DAYS) || 3,
    brochurePath: process.env.BROCHURE_PATH || './attachments/brochure.pdf',
    companyName: process.env.COMPANY_NAME || 'Your Company Name',
  },
};

// Validation
const requiredEnvVars = [
  'GOOGLE_SHEET_ID',
  'GOOGLE_SERVICE_ACCOUNT_EMAIL',
  'GOOGLE_PRIVATE_KEY',
  'LINE_CHANNEL_ACCESS_TOKEN',
  'OPENAI_API_KEY',
  'GMAIL_USER',
  'GMAIL_APP_PASSWORD',
];

const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('❌ Missing required environment variables:');
  missingVars.forEach(varName => console.error(`   - ${varName}`));
  console.error('\nPlease check your .env file and ensure all required variables are set.');
  if (config.app.nodeEnv === 'production') {
    process.exit(1);
  }
}

export default config;
