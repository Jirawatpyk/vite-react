import { google } from 'googleapis';
import config from '../config/index.js';
import logger from '../utils/logger.js';
import { SHEET_COLUMNS } from '../types/index.js';

class GoogleSheetsService {
  constructor() {
    this.sheets = null;
    this.auth = null;
    this.initialized = false;
  }

  /**
   * Initialize Google Sheets API with service account
   */
  async initialize() {
    try {
      this.auth = new google.auth.JWT(
        config.googleSheet.serviceAccountEmail,
        null,
        config.googleSheet.privateKey,
        ['https://www.googleapis.com/auth/spreadsheets']
      );

      await this.auth.authorize();
      this.sheets = google.sheets({ version: 'v4', auth: this.auth });
      this.initialized = true;
      logger.info('✅ Google Sheets API initialized successfully');
    } catch (error) {
      logger.error('❌ Failed to initialize Google Sheets API:', error);
      throw error;
    }
  }

  /**
   * Get all rows from the sheet
   * @param {string} range - Sheet range (e.g., 'Sheet1!A2:J')
   * @returns {Promise<Array>}
   */
  async getRows(range = 'Sheet1!A2:J') {
    try {
      if (!this.initialized) {
        await this.initialize();
      }

      const response = await this.sheets.spreadsheets.values.get({
        spreadsheetId: config.googleSheet.sheetId,
        range,
      });

      return response.data.values || [];
    } catch (error) {
      logger.error('❌ Failed to get rows from Google Sheets:', error);
      throw error;
    }
  }

  /**
   * Get unprocessed customers (where PROCESSED column is empty or FALSE)
   * @returns {Promise<Array<Object>>}
   */
  async getUnprocessedCustomers() {
    try {
      const rows = await this.getRows();
      const customers = [];

      rows.forEach((row, index) => {
        const processed = row[8]?.toUpperCase(); // Column I (PROCESSED)

        // Only process if column is empty or FALSE
        if (!processed || processed === 'FALSE' || processed === '') {
          customers.push({
            rowIndex: index + 2, // +2 because: 0-indexed + header row
            id: `CUST-${Date.now()}-${index}`,
            timestamp: row[0] || '',
            name: row[1] || '',
            email: row[2] || '',
            phone: row[3] || '',
            company: row[4] || '',
            interest: row[5] || '',
            budget: row[6] || '',
            notes: row[7] || '',
            processed: false,
            followUpDate: row[9] || '',
          });
        }
      });

      logger.info(`📊 Found ${customers.length} unprocessed customer(s)`);
      return customers;
    } catch (error) {
      logger.error('❌ Failed to get unprocessed customers:', error);
      throw error;
    }
  }

  /**
   * Mark a customer as processed
   * @param {number} rowIndex - Row number in the sheet
   * @param {string} followUpDate - Follow-up date to set
   */
  async markAsProcessed(rowIndex, followUpDate = '') {
    try {
      if (!this.initialized) {
        await this.initialize();
      }

      const updates = [
        {
          range: `Sheet1!${SHEET_COLUMNS.PROCESSED}${rowIndex}`,
          values: [['TRUE']],
        },
      ];

      if (followUpDate) {
        updates.push({
          range: `Sheet1!${SHEET_COLUMNS.FOLLOW_UP_DATE}${rowIndex}`,
          values: [[followUpDate]],
        });
      }

      await this.sheets.spreadsheets.values.batchUpdate({
        spreadsheetId: config.googleSheet.sheetId,
        resource: {
          valueInputOption: 'RAW',
          data: updates,
        },
      });

      logger.info(`✅ Marked row ${rowIndex} as processed`);
    } catch (error) {
      logger.error(`❌ Failed to mark row ${rowIndex} as processed:`, error);
      throw error;
    }
  }

  /**
   * Get customers due for follow-up today
   * @returns {Promise<Array<Object>>}
   */
  async getFollowUpCustomers() {
    try {
      const rows = await this.getRows();
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      const customers = [];

      rows.forEach((row, index) => {
        const followUpDate = row[9]; // Column J (FOLLOW_UP_DATE)
        const processed = row[8]?.toUpperCase(); // Column I

        if (processed === 'TRUE' && followUpDate === today) {
          customers.push({
            rowIndex: index + 2,
            id: `CUST-${Date.now()}-${index}`,
            timestamp: row[0] || '',
            name: row[1] || '',
            email: row[2] || '',
            phone: row[3] || '',
            company: row[4] || '',
            interest: row[5] || '',
            budget: row[6] || '',
            notes: row[7] || '',
            processed: true,
            followUpDate: row[9] || '',
          });
        }
      });

      logger.info(`📅 Found ${customers.length} customer(s) for follow-up today`);
      return customers;
    } catch (error) {
      logger.error('❌ Failed to get follow-up customers:', error);
      throw error;
    }
  }

  /**
   * Add a note to a customer row
   * @param {number} rowIndex - Row number in the sheet
   * @param {string} note - Note to append
   */
  async addNote(rowIndex, note) {
    try {
      if (!this.initialized) {
        await this.initialize();
      }

      const currentNote = await this.sheets.spreadsheets.values.get({
        spreadsheetId: config.googleSheet.sheetId,
        range: `Sheet1!${SHEET_COLUMNS.NOTES}${rowIndex}`,
      });

      const existingNote = currentNote.data.values?.[0]?.[0] || '';
      const timestamp = new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' });
      const newNote = existingNote
        ? `${existingNote}\n[${timestamp}] ${note}`
        : `[${timestamp}] ${note}`;

      await this.sheets.spreadsheets.values.update({
        spreadsheetId: config.googleSheet.sheetId,
        range: `Sheet1!${SHEET_COLUMNS.NOTES}${rowIndex}`,
        valueInputOption: 'RAW',
        resource: {
          values: [[newNote]],
        },
      });

      logger.info(`📝 Added note to row ${rowIndex}`);
    } catch (error) {
      logger.error(`❌ Failed to add note to row ${rowIndex}:`, error);
      throw error;
    }
  }
}

export default new GoogleSheetsService();
