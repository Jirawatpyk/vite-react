import axios from 'axios';
import config from '../config/index.js';
import logger from '../utils/logger.js';

class LineNotifyService {
  constructor() {
    this.apiUrl = 'https://api.line.me/v2/bot/message/push';
  }

  /**
   * Send a push message to LINE OA
   * @param {string} to - User ID or Group ID
   * @param {Array} messages - Array of message objects
   * @returns {Promise<boolean>}
   */
  async sendMessage(to, messages) {
    try {
      const response = await axios.post(
        this.apiUrl,
        {
          to: to || config.line.notifyGroupId,
          messages,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${config.line.channelAccessToken}`,
          },
        }
      );

      logger.info('✅ LINE message sent successfully');
      return true;
    } catch (error) {
      logger.error('❌ Failed to send LINE message:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Send new customer notification
   * @param {Object} customer - Customer data
   * @returns {Promise<boolean>}
   */
  async notifyNewCustomer(customer) {
    try {
      const message = {
        type: 'flex',
        altText: `🎉 ลูกค้าใหม่: ${customer.name}`,
        contents: {
          type: 'bubble',
          hero: {
            type: 'box',
            layout: 'vertical',
            contents: [
              {
                type: 'text',
                text: '🎉 ลูกค้าใหม่',
                weight: 'bold',
                size: 'xl',
                color: '#ffffff',
              },
            ],
            backgroundColor: '#27ACB2',
            paddingAll: '20px',
          },
          body: {
            type: 'box',
            layout: 'vertical',
            contents: [
              {
                type: 'box',
                layout: 'vertical',
                margin: 'lg',
                spacing: 'sm',
                contents: [
                  {
                    type: 'box',
                    layout: 'baseline',
                    spacing: 'sm',
                    contents: [
                      {
                        type: 'text',
                        text: '👤 ชื่อ:',
                        color: '#aaaaaa',
                        size: 'sm',
                        flex: 2,
                      },
                      {
                        type: 'text',
                        text: customer.name,
                        wrap: true,
                        color: '#666666',
                        size: 'sm',
                        flex: 5,
                      },
                    ],
                  },
                  {
                    type: 'box',
                    layout: 'baseline',
                    spacing: 'sm',
                    contents: [
                      {
                        type: 'text',
                        text: '🏢 บริษัท:',
                        color: '#aaaaaa',
                        size: 'sm',
                        flex: 2,
                      },
                      {
                        type: 'text',
                        text: customer.company || '-',
                        wrap: true,
                        color: '#666666',
                        size: 'sm',
                        flex: 5,
                      },
                    ],
                  },
                  {
                    type: 'box',
                    layout: 'baseline',
                    spacing: 'sm',
                    contents: [
                      {
                        type: 'text',
                        text: '📧 อีเมล:',
                        color: '#aaaaaa',
                        size: 'sm',
                        flex: 2,
                      },
                      {
                        type: 'text',
                        text: customer.email,
                        wrap: true,
                        color: '#666666',
                        size: 'sm',
                        flex: 5,
                      },
                    ],
                  },
                  {
                    type: 'box',
                    layout: 'baseline',
                    spacing: 'sm',
                    contents: [
                      {
                        type: 'text',
                        text: '📱 เบอร์:',
                        color: '#aaaaaa',
                        size: 'sm',
                        flex: 2,
                      },
                      {
                        type: 'text',
                        text: customer.phone || '-',
                        wrap: true,
                        color: '#666666',
                        size: 'sm',
                        flex: 5,
                      },
                    ],
                  },
                  {
                    type: 'box',
                    layout: 'baseline',
                    spacing: 'sm',
                    contents: [
                      {
                        type: 'text',
                        text: '💼 สนใจ:',
                        color: '#aaaaaa',
                        size: 'sm',
                        flex: 2,
                      },
                      {
                        type: 'text',
                        text: customer.interest || '-',
                        wrap: true,
                        color: '#666666',
                        size: 'sm',
                        flex: 5,
                      },
                    ],
                  },
                  {
                    type: 'box',
                    layout: 'baseline',
                    spacing: 'sm',
                    contents: [
                      {
                        type: 'text',
                        text: '💰 งบประมาณ:',
                        color: '#aaaaaa',
                        size: 'sm',
                        flex: 2,
                      },
                      {
                        type: 'text',
                        text: customer.budget || '-',
                        wrap: true,
                        color: '#666666',
                        size: 'sm',
                        flex: 5,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          footer: {
            type: 'box',
            layout: 'vertical',
            spacing: 'sm',
            contents: [
              {
                type: 'text',
                text: `⏰ ${customer.timestamp}`,
                size: 'xs',
                color: '#aaaaaa',
                align: 'center',
              },
              {
                type: 'separator',
                margin: 'md',
              },
              {
                type: 'text',
                text: '✅ อีเมลต้อนรับถูกส่งอัตโนมัติแล้ว',
                size: 'xs',
                color: '#27ACB2',
                align: 'center',
                margin: 'md',
              },
            ],
          },
        },
      };

      return await this.sendMessage(config.line.notifyGroupId, [message]);
    } catch (error) {
      logger.error('❌ Failed to notify new customer:', error);
      throw error;
    }
  }

  /**
   * Send follow-up scheduled notification
   * @param {Object} customer - Customer data
   * @param {string} followUpDate - Follow-up date
   * @returns {Promise<boolean>}
   */
  async notifyFollowUpScheduled(customer, followUpDate) {
    try {
      const message = {
        type: 'text',
        text: `📅 ตั้งเวลา Follow-up แล้ว\n\n` +
              `👤 ลูกค้า: ${customer.name}\n` +
              `📧 อีเมล: ${customer.email}\n` +
              `📅 วันที่ติดตาม: ${followUpDate}\n\n` +
              `✅ ระบบจะส่งอีเมลติดตามอัตโนมัติในวันที่กำหนด`,
      };

      return await this.sendMessage(config.line.notifyGroupId, [message]);
    } catch (error) {
      logger.error('❌ Failed to notify follow-up scheduled:', error);
      throw error;
    }
  }

  /**
   * Send error notification
   * @param {string} errorMessage - Error message
   * @param {Object} [customer] - Customer data if available
   * @returns {Promise<boolean>}
   */
  async notifyError(errorMessage, customer = null) {
    try {
      let text = `⚠️ เกิดข้อผิดพลาดในระบบ\n\n${errorMessage}`;

      if (customer) {
        text += `\n\n👤 ลูกค้า: ${customer.name}\n📧 อีเมล: ${customer.email}`;
      }

      const message = {
        type: 'text',
        text,
      };

      return await this.sendMessage(config.line.notifyGroupId, [message]);
    } catch (error) {
      logger.error('❌ Failed to send error notification:', error);
      // Don't throw here to prevent infinite error loop
      return false;
    }
  }

  /**
   * Send simple text notification
   * @param {string} text - Text message
   * @returns {Promise<boolean>}
   */
  async notifyText(text) {
    try {
      const message = {
        type: 'text',
        text,
      };

      return await this.sendMessage(config.line.notifyGroupId, [message]);
    } catch (error) {
      logger.error('❌ Failed to send text notification:', error);
      throw error;
    }
  }
}

export default new LineNotifyService();
