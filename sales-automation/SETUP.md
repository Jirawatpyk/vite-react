# 📚 คู่มือการติดตั้งโดยละเอียด

คู่มือนี้จะแนะนำขั้นตอนการติดตั้งและตั้งค่าระบบทีละขั้นตอน

## 📋 สิ่งที่ต้องเตรียม

- [ ] Node.js 18+ ติดตั้งแล้ว
- [ ] Google Account
- [ ] LINE Official Account (หรือ LINE Notify)
- [ ] OpenAI Account (ChatGPT API)
- [ ] Gmail Account

## 1️⃣ ตั้งค่า Google Form และ Google Sheets

### สร้าง Google Form

1. ไปที่ [Google Forms](https://forms.google.com/)
2. สร้างฟอร์มใหม่ ชื่อ "Customer Lead Form"
3. เพิ่มคำถามตามนี้:
   - ชื่อ-นามสกุล (Short answer) - Required
   - อีเมล (Email) - Required
   - เบอร์โทรศัพท์ (Short answer)
   - ชื่อบริษัท (Short answer)
   - สนใจผลิตภัณฑ์/บริการ (Paragraph)
   - งบประมาณโดยประมาณ (Multiple choice)
   - หมายเหตุเพิ่มเติม (Paragraph)

4. ตั้งค่าให้ส่งคำตอบไปยัง Google Sheets
   - คลิก "Responses" tab
   - คลิก Google Sheets icon
   - สร้าง spreadsheet ใหม่

### เพิ่ม Columns ใน Google Sheets

1. เปิด Google Sheets ที่สร้างจากฟอร์ม
2. เพิ่ม 2 columns ใหม่:
   - Column I: "Processed" (พิมพ์ "Processed" ในแถวที่ 1)
   - Column J: "Follow-up Date" (พิมพ์ "Follow-up Date" ในแถวที่ 1)

3. คัดลอก Spreadsheet ID จาก URL:
   ```
   https://docs.google.com/spreadsheets/d/[SPREADSHEET_ID]/edit
   ```
   เก็บ ID นี้ไว้ใช้ในขั้นตอนถัดไป

## 2️⃣ ตั้งค่า Google Cloud และ Service Account

### สร้าง Google Cloud Project

1. ไปที่ [Google Cloud Console](https://console.cloud.google.com/)
2. คลิก "Select a project" → "New Project"
3. ตั้งชื่อ project: "Sales Automation"
4. คลิก "Create"

### เปิดใช้งาน Google Sheets API

1. ในเมนูซ้าย เลือก "APIs & Services" → "Library"
2. ค้นหา "Google Sheets API"
3. คลิก "Enable"

### สร้าง Service Account

1. ไปที่ "APIs & Services" → "Credentials"
2. คลิก "Create Credentials" → "Service Account"
3. ตั้งชื่อ: "sales-automation-sa"
4. คลิก "Create and Continue"
5. เลือก Role: "Editor" (หรือ "Viewer" + "Editor" สำหรับ Sheets)
6. คลิก "Continue" → "Done"

### ดาวน์โหลด Service Account Key

1. ในหน้า Credentials หา Service Account ที่สร้าง
2. คลิกที่ email ของ Service Account
3. ไปที่ tab "Keys"
4. คลิก "Add Key" → "Create new key"
5. เลือก "JSON"
6. ดาวน์โหลดไฟล์ JSON

### แชร์ Google Sheets ให้ Service Account

1. เปิดไฟล์ JSON ที่ดาวน์โหลด
2. คัดลอก `client_email` (จะมีรูปแบบ: xxx@xxx.iam.gserviceaccount.com)
3. กลับไปที่ Google Sheets
4. คลิก "Share" มุมขวาบน
5. วาง Service Account email
6. เลือก permission: "Editor"
7. **ยกเลิกการติ๊ก "Notify people"**
8. คลิก "Share"

### เตรียมข้อมูลสำหรับ .env

จากไฟล์ JSON ที่ดาวน์โหลด:
- `client_email` → `GOOGLE_SERVICE_ACCOUNT_EMAIL`
- `private_key` → `GOOGLE_PRIVATE_KEY` (รวม \\n ด้วย)

## 3️⃣ ตั้งค่า LINE Official Account

### สร้าง LINE OA Channel

1. ไปที่ [LINE Developers Console](https://developers.line.biz/console/)
2. Login ด้วย LINE account
3. สร้าง Provider ใหม่ (ถ้ายังไม่มี)
4. คลิก "Create a new channel"
5. เลือก "Messaging API"
6. กรอกข้อมูล:
   - Channel name: "Sales Automation Bot"
   - Channel description: "แจ้งเตือนลูกค้าใหม่"
   - Category: Business
7. ยอมรับ Terms of Use
8. คลิก "Create"

### ตั้งค่า Channel

1. ไปที่ tab "Messaging API"
2. Scroll ลงหา "Channel access token"
3. คลิก "Issue" เพื่อสร้าง token
4. คัดลอก token → `LINE_CHANNEL_ACCESS_TOKEN`

### เพิ่ม Bot เข้ากลุ่ม

1. ในหน้า Messaging API scroll หา "QR code"
2. สแกน QR code ด้วย LINE app
3. เพิ่ม Bot เป็นเพื่อน
4. สร้างกลุ่มใหม่หรือเพิ่ม Bot เข้ากลุ่มที่มีอยู่

### หา Group ID

**วิธีที่ 1: ใช้ LINE Official Account Manager**
1. ไปที่ [LINE OA Manager](https://manager.line.biz/)
2. เลือก account ของคุณ
3. Settings → Response settings
4. หา Webhook URL และ Group ID

**วิธีที่ 2: ใช้ API**
1. ส่งข้อความใดๆ ในกลุ่ม
2. เรียก API เพื่อดู events
3. หา groupId จาก response

สำหรับตอนนี้ คุณสามารถใช้ User ID ของคุณเองก่อน:
- ส่งข้อความหา Bot
- Bot จะตอบกลับพร้อม User ID

## 4️⃣ ตั้งค่า Gmail

### เปิด 2-Step Verification

1. ไปที่ [Google Account](https://myaccount.google.com/)
2. คลิก "Security" ในเมนูซ้าย
3. หา "2-Step Verification"
4. คลิก "Get Started" และทำตามขั้นตอน

### สร้าง App Password

1. ยังอยู่ในหน้า Security
2. หา "App passwords"
3. เลือก app: "Mail"
4. เลือก device: "Other (Custom name)"
5. ตั้งชื่อ: "Sales Automation"
6. คลิก "Generate"
7. คัดลอก password 16 หลัก → `GMAIL_APP_PASSWORD`

**หมายเหตุ:** Password นี้จะแสดงแค่ครั้งเดียว ให้บันทึกไว้ทันที

## 5️⃣ ตั้งค่า OpenAI API

### สร้าง API Key

1. ไปที่ [OpenAI Platform](https://platform.openai.com/)
2. Sign up หรือ Login
3. ไปที่ [API Keys](https://platform.openai.com/api-keys)
4. คลิก "Create new secret key"
5. ตั้งชื่อ: "Sales Automation"
6. คัดลอก key → `OPENAI_API_KEY`

### เติมเครดิต

1. ไปที่ [Billing](https://platform.openai.com/account/billing)
2. Add payment method
3. Add credits (แนะนำ $10 ขึ้นไป)

**ประมาณการค่าใช้จ่าย:**
- 1 email = ~$0.01-0.02
- 100 customers/month = ~$1-2

## 6️⃣ ติดตั้งและรันระบบ

### Clone และติดตั้ง

```bash
cd sales-automation
npm install
```

### สร้างไฟล์ .env

```bash
cp .env.example .env
```

แก้ไขไฟล์ `.env` ด้วยข้อมูลทั้งหมดที่เตรียมไว้:

```env
# Google Sheets
GOOGLE_SHEET_ID=1xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
GOOGLE_SERVICE_ACCOUNT_EMAIL=sales-automation-sa@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n"

# LINE OA
LINE_CHANNEL_ACCESS_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
LINE_NOTIFY_GROUP_ID=Uxxxxxxxxxxxxx

# OpenAI
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
OPENAI_MODEL=gpt-4-turbo-preview

# Gmail
GMAIL_USER=youremail@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx

# Config
NODE_ENV=production
CHECK_INTERVAL_MINUTES=1
FOLLOW_UP_DAYS=3
COMPANY_NAME=Your Company Name
BROCHURE_PATH=./attachments/brochure.pdf
```

**⚠️ สำคัญ:**
- `GOOGLE_PRIVATE_KEY` ต้องอยู่ในเครื่องหมาย quotes และมี `\n`
- ไม่ต้องใส่เว้นวรรคใน `GMAIL_APP_PASSWORD`

### เพิ่มโบรชัวร์

```bash
# วางไฟล์ PDF ของคุณ
cp ~/Downloads/brochure.pdf sales-automation/attachments/brochure.pdf
```

### ทดสอบระบบ

```bash
# รันแบบ development
npm run dev
```

ตรวจสอบว่า:
- ✅ เชื่อมต่อ Google Sheets สำเร็จ
- ✅ เชื่อมต่อ Gmail สำเร็จ
- ✅ ไม่มี error ใน console

### ทดสอบด้วยข้อมูลจริง

1. กรอก Google Form
2. รอ 1 นาที (หรือน้อยกว่า)
3. ตรวจสอบว่า:
   - ✅ ได้รับอีเมลต้อนรับ
   - ✅ ได้รับการแจ้งเตือนใน LINE
   - ✅ Processed column เปลี่ยนเป็น TRUE
   - ✅ Follow-up Date ถูกตั้งค่า

## 7️⃣ Deploy สำหรับ Production

### ใช้ PM2 (แนะนำ)

```bash
# ติดตั้ง PM2
npm install -g pm2

# รันระบบ
pm2 start src/index.js --name sales-automation

# ตั้งให้รันอัตโนมัติเมื่อ restart server
pm2 startup
pm2 save

# ดู logs
pm2 logs sales-automation

# Monitor
pm2 monit
```

### ใช้ systemd (Linux)

สร้างไฟล์ `/etc/systemd/system/sales-automation.service`:

```ini
[Unit]
Description=Sales Automation System
After=network.target

[Service]
Type=simple
User=youruser
WorkingDirectory=/path/to/sales-automation
ExecStart=/usr/bin/node src/index.js
Restart=always
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable sales-automation
sudo systemctl start sales-automation
sudo systemctl status sales-automation
```

### Deploy บน Cloud

**Google Cloud Run / AWS / Azure:**
- สร้าง Dockerfile
- Build image
- Deploy ตามคู่มือของแต่ละ platform

## 🔍 การตรวจสอบและ Debug

### ตรวจสอบ Logs

```bash
# Real-time logs
tail -f logs/combined.log

# Error logs only
tail -f logs/error.log

# ด้วย PM2
pm2 logs sales-automation
```

### Common Issues

**Error: Cannot find Google Sheet**
- ตรวจสอบ GOOGLE_SHEET_ID
- ตรวจสอบว่าแชร์ให้ Service Account แล้ว

**Error: Gmail authentication failed**
- ตรวจสอบ App Password
- ตรวจสอบว่าเปิด 2FA แล้ว

**Error: LINE push message failed**
- ตรวจสอบ Channel Access Token
- ตรวจสอบ Group ID หรือ User ID

**Error: OpenAI API failed**
- ตรวจสอบ API Key
- ตรวจสอบ credits
- ระบบจะใช้ fallback template อัตโนมัติ

## 📊 Monitoring

### ตั้ง Alerts

เพิ่ม monitoring service เช่น:
- PM2 Plus
- Sentry
- LogRocket
- New Relic

### Health Check

ระบบมี health check อัตโนมัติทุกชั่วโมง ตรวจสอบได้ใน logs

## 🎉 เสร็จสิ้น!

ระบบพร้อมใช้งานแล้ว!

**Next Steps:**
1. ทดสอบกับข้อมูลจริง
2. ตั้งค่า monitoring
3. ปรับแต่ง email templates ใน `src/services/chatgpt.js`
4. ปรับแต่ง LINE message templates ใน `src/services/lineNotify.js`

**ต้องการความช่วยเหลือ?**
- ตรวจสอบ logs
- ตรวจสอบ README.md
- ตรวจสอบ API quotas
