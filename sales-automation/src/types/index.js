/**
 * @typedef {Object} Customer
 * @property {string} id - Unique customer ID (row number or timestamp)
 * @property {string} timestamp - Timestamp when form was submitted
 * @property {string} name - Customer full name
 * @property {string} email - Customer email address
 * @property {string} phone - Customer phone number
 * @property {string} company - Company name
 * @property {string} interest - Product/Service interest
 * @property {string} budget - Budget range
 * @property {string} notes - Additional notes
 * @property {boolean} processed - Whether this lead has been processed
 * @property {string} [followUpDate] - Scheduled follow-up date
 */

/**
 * @typedef {Object} EmailTemplate
 * @property {string} subject - Email subject
 * @property {string} body - Email body (HTML)
 * @property {Array<string>} [attachments] - Attachment file paths
 */

/**
 * @typedef {Object} LineMessage
 * @property {string} type - Message type (text, flex, etc.)
 * @property {string} text - Message text content
 */

/**
 * @typedef {Object} WorkflowResult
 * @property {boolean} success - Whether workflow completed successfully
 * @property {Customer} customer - Customer data
 * @property {Object} results - Results from each step
 * @property {boolean} results.lineNotified - LINE notification sent
 * @property {boolean} results.emailSent - Email sent
 * @property {string} [results.error] - Error message if any
 */

export const SHEET_COLUMNS = {
  TIMESTAMP: 'A',
  NAME: 'B',
  EMAIL: 'C',
  PHONE: 'D',
  COMPANY: 'E',
  INTEREST: 'F',
  BUDGET: 'G',
  NOTES: 'H',
  PROCESSED: 'I',
  FOLLOW_UP_DATE: 'J',
};

export const EMAIL_TEMPLATES = {
  WELCOME: 'welcome',
  FOLLOW_UP: 'follow_up',
  THANK_YOU: 'thank_you',
};

export const LINE_MESSAGE_TYPES = {
  NEW_LEAD: 'new_lead',
  FOLLOW_UP_SCHEDULED: 'follow_up_scheduled',
  EMAIL_SENT: 'email_sent',
  ERROR: 'error',
};
