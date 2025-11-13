import OpenAI from 'openai';
import config from '../config/index.js';
import logger from '../utils/logger.js';

class ChatGPTService {
  constructor() {
    this.client = new OpenAI({
      apiKey: config.openai.apiKey,
    });
  }

  /**
   * Generate personalized welcome email content
   * @param {Object} customer - Customer data
   * @returns {Promise<Object>} - { subject, body }
   */
  async generateWelcomeEmail(customer) {
    try {
      const prompt = `คุณเป็น Sales & Marketing Professional ที่เชี่ยวชาญในการเขียนอีเมลติดต่อลูกค้า

ข้อมูลลูกค้า:
- ชื่อ: ${customer.name}
- บริษัท: ${customer.company || 'ไม่ระบุ'}
- สนใจผลิตภัณฑ์/บริการ: ${customer.interest || 'ไม่ระบุ'}
- งบประมาณ: ${customer.budget || 'ไม่ระบุ'}
- หมายเหตุ: ${customer.notes || 'ไม่มี'}

กรุณาสร้างอีเมลต้อนรับที่:
1. เป็นกันเอง แต่มืออาชีพ
2. แสดงความขอบคุณที่สนใจ
3. สรุปข้อมูลที่ลูกค้าแจ้งความสนใจ
4. แนะนำสิ่งที่บริษัทสามารถช่วยได้
5. มีคำกระตุ้นให้ติดต่อกลับ (Call-to-Action)
6. ระบุว่ามีโบรชัวร์แนบมาด้วย

กรุณาตอบกลับในรูปแบบ JSON:
{
  "subject": "หัวข้ออีเมล",
  "body": "เนื้อหาอีเมลในรูปแบบ HTML"
}`;

      const completion = await this.client.chat.completions.create({
        model: config.openai.model,
        messages: [
          {
            role: 'system',
            content: 'คุณเป็น Sales & Marketing Expert ที่เชี่ยวชาญในการเขียนอีเมลธุรกิจภาษาไทย กรุณาตอบเป็น JSON เท่านั้น',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 1000,
        response_format: { type: 'json_object' },
      });

      const result = JSON.parse(completion.choices[0].message.content);
      logger.info('✅ Welcome email generated successfully');

      return {
        subject: result.subject,
        body: result.body,
      };
    } catch (error) {
      logger.error('❌ Failed to generate welcome email:', error);
      // Fallback to template
      return this.getWelcomeEmailTemplate(customer);
    }
  }

  /**
   * Generate personalized follow-up email content
   * @param {Object} customer - Customer data
   * @returns {Promise<Object>} - { subject, body }
   */
  async generateFollowUpEmail(customer) {
    try {
      const prompt = `คุณเป็น Sales & Marketing Professional ที่เชี่ยวชาญในการเขียนอีเมลติดตามลูกค้า

ข้อมูลลูกค้า:
- ชื่อ: ${customer.name}
- บริษัท: ${customer.company || 'ไม่ระบุ'}
- สนใจผลิตภัณฑ์/บริการ: ${customer.interest || 'ไม่ระบุ'}
- งบประมาณ: ${customer.budget || 'ไม่ระบุ'}

กรุณาสร้างอีเมลติดตามที่:
1. เตือนถึงการติดต่อครั้งแรก
2. ถามความคืบหน้า/ข้อสงสัย
3. เสนอการนัดหมายหรือการสาธิต
4. แสดงความพร้อมให้ความช่วยเหลือ
5. มี Call-to-Action ที่ชัดเจน
6. ไม่ aggressive เกินไป

กรุณาตอบกลับในรูปแบบ JSON:
{
  "subject": "หัวข้ออีเมล",
  "body": "เนื้อหาอีเมลในรูปแบบ HTML"
}`;

      const completion = await this.client.chat.completions.create({
        model: config.openai.model,
        messages: [
          {
            role: 'system',
            content: 'คุณเป็น Sales & Marketing Expert ที่เชี่ยวชาญในการเขียนอีเมลธุรกิจภาษาไทย กรุณาตอบเป็น JSON เท่านั้น',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 1000,
        response_format: { type: 'json_object' },
      });

      const result = JSON.parse(completion.choices[0].message.content);
      logger.info('✅ Follow-up email generated successfully');

      return {
        subject: result.subject,
        body: result.body,
      };
    } catch (error) {
      logger.error('❌ Failed to generate follow-up email:', error);
      // Fallback to template
      return this.getFollowUpEmailTemplate(customer);
    }
  }

  /**
   * Fallback welcome email template
   * @param {Object} customer - Customer data
   * @returns {Object}
   */
  getWelcomeEmailTemplate(customer) {
    return {
      subject: `ยินดีต้อนรับคุณ${customer.name} - ขอบคุณที่สนใจ ${config.followUp.companyName}`,
      body: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #27ACB2;">สวัสดีคุณ${customer.name}</h2>

          <p>ขอบคุณที่ให้ความสนใจ <strong>${config.followUp.companyName}</strong></p>

          <p>เราได้รับข้อมูลของคุณเรียบร้อยแล้ว และรู้สึกยินดีเป็นอย่างยิ่งที่มีโอกาสได้รับใช้คุณ</p>

          <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #333;">สรุปข้อมูลที่คุณแจ้งความสนใจ:</h3>
            ${customer.company ? `<p>🏢 <strong>บริษัท:</strong> ${customer.company}</p>` : ''}
            ${customer.interest ? `<p>💼 <strong>สนใจ:</strong> ${customer.interest}</p>` : ''}
            ${customer.budget ? `<p>💰 <strong>งบประมาณ:</strong> ${customer.budget}</p>` : ''}
          </div>

          <p>ทีมงานของเราพร้อมที่จะช่วยเหลือและให้คำปรึกษาเกี่ยวกับผลิตภัณฑ์และบริการของเรา</p>

          <p>เราได้แนบโบรชัวร์พร้อมรายละเอียดมาให้ในอีเมลนี้ หากคุณมีคำถามหรือต้องการข้อมูลเพิ่มเติม สามารถติดต่อกลับมาได้ทันที</p>

          <div style="margin: 30px 0; text-align: center;">
            <a href="mailto:${config.gmail.user}" style="background: #27ACB2; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">ติดต่อเรา</a>
          </div>

          <p>ขอบคุณอีกครั้ง และหวังว่าจะได้มีโอกาสทำงานร่วมกันในอนาคต</p>

          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px;">
            <p><strong>${config.followUp.companyName}</strong></p>
            <p>Email: ${config.gmail.user}</p>
          </div>
        </div>
      `,
    };
  }

  /**
   * Fallback follow-up email template
   * @param {Object} customer - Customer data
   * @returns {Object}
   */
  getFollowUpEmailTemplate(customer) {
    return {
      subject: `ติดตามความคืบหน้า - ${customer.name}`,
      body: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #27ACB2;">สวัสดีคุณ${customer.name}</h2>

          <p>เราหวังว่าอีเมลฉบับนี้จะพบคุณในยามที่ดี</p>

          <p>เราได้ส่งข้อมูลเกี่ยวกับผลิตภัณฑ์และบริการของ <strong>${config.followUp.companyName}</strong> ไปให้คุณเมื่อไม่กี่วันที่ผ่านมา และอยากติดตามดูว่า:</p>

          <ul style="line-height: 1.8;">
            <li>คุณได้รับข้อมูลครบถ้วนหรือไม่</li>
            <li>มีคำถามหรือข้อสงสัยเพิ่มเติมหรือไม่</li>
            <li>ต้องการนัดหมายเพื่อพูดคุยรายละเอียดเพิ่มเติมหรือไม่</li>
          </ul>

          <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p style="margin: 0;"><strong>💡 เราพร้อมที่จะ:</strong></p>
            <ul style="margin: 10px 0;">
              <li>ให้คำปรึกษาเกี่ยวกับโซลูชันที่เหมาะกับคุณ</li>
              <li>สาธิตการใช้งานผลิตภัณฑ์</li>
              <li>จัดทำข้อเสนอที่เหมาะสมกับงบประมาณของคุณ</li>
            </ul>
          </div>

          <p>หากคุณสะดวก เราขอเชิญชวนให้นัดหมายเวลาเพื่อพูดคุยรายละเอียดเพิ่มเติมค่ะ</p>

          <div style="margin: 30px 0; text-align: center;">
            <a href="mailto:${config.gmail.user}" style="background: #27ACB2; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">ตอบกลับเลย</a>
          </div>

          <p>ขอบคุณสำหรับความสนใจ และหวังว่าจะได้ยินข่าวจากคุณเร็วๆ นี้</p>

          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px;">
            <p><strong>${config.followUp.companyName}</strong></p>
            <p>Email: ${config.gmail.user}</p>
          </div>
        </div>
      `,
    };
  }
}

export default new ChatGPTService();
