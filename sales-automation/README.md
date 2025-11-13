# 🚀 Sales Automation System - Product Grade

ระบบ Automation แบบมาตรฐาน Product Grade สำหรับการจัดการ Lead ลูกค้าอัตโนมัติ

## 📋 สรุประบบ

ระบบนี้จะทำงานอัตโนมัติเมื่อมีลูกค้าใหม่กรอกข้อมูลใน Google Form:

```
ลูกค้ากรอก Google Form
         ↓
   Google Sheets บันทึกข้อมูล
         ↓
   Node.js ตรวจสอบข้อมูลใหม่ทุก 1 นาที
         ↓
   ChatGPT สร้างอีเมลส่วนบุคคล
         ↓
   Gmail ส่งอีเมลพร้อมโบรชัวร์
         ↓
   LINE OA แจ้งเตือนทีมขาย
         ↓
   ตั้งเวลา Follow-up อัตโนมัติ
```

## ✨ คุณสมบัติหลัก

- ✅ ตรวจสอบลูกค้าใหม่อัตโนมัติทุก 1 นาที
- ✅ ส่งอีเมลต้อนรับพร้อมโบรชัวร์อัตโนมัติ
- ✅ ใช้ ChatGPT สร้างเนื้อหาอีเมลส่วนบุคคล
- ✅ แจ้งเตือนทีม LINE OA ทันที
- ✅ ตั้งเวลา Follow-up อัตโนมัติ (3 วัน)
- ✅ ส่งอีเมล Follow-up อัตโนมัติ
- ✅ บันทึก Log ทุกขั้นตอน
- ✅ Error handling และ retry mechanism
- ✅ Production-ready และ scalable

## 🏗️ โครงสร้างโปรเจกต์

```
sales-automation/
├── src/
│   ├── config/          # การตั้งค่าระบบ
│   ├── services/        # บริการหลัก
│   │   ├── googleSheets.js   # Google Sheets API
│   │   ├── lineNotify.js     # LINE OA Integration
│   │   ├── chatgpt.js        # ChatGPT API
│   │   ├── gmail.js          # Gmail Service
│   │   └── workflow.js       # Workflow Orchestration
│   ├── jobs/            # Scheduled Jobs
│   │   └── scheduler.js
│   ├── utils/           # Utilities
│   │   └── logger.js
│   ├── types/           # Type definitions
│   └── index.js         # Main application
├── logs/                # Log files
├── attachments/         # ไฟล์แนบ (โบรชัวร์)
├── .env                 # Environment variables
└── package.json
```

## 📦 การติดตั้ง

### 1. ติดตั้ง Dependencies

```bash
cd sales-automation
npm install
```

### 2. ตั้งค่า Environment Variables

คัดลอกไฟล์ `.env.example` เป็น `.env`:

```bash
cp .env.example .env
```

แก้ไขไฟล์ `.env` ด้วยข้อมูลของคุณ:

```env
# Google Sheets
GOOGLE_SHEET_ID=your_google_sheet_id
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# LINE OA
LINE_CHANNEL_ACCESS_TOKEN=your_line_channel_access_token
LINE_NOTIFY_GROUP_ID=your_group_id

# OpenAI ChatGPT
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4-turbo-preview

# Gmail
GMAIL_USER=your_email@gmail.com
GMAIL_APP_PASSWORD=your_app_password

# Configuration
NODE_ENV=production
CHECK_INTERVAL_MINUTES=1
FOLLOW_UP_DAYS=3
COMPANY_NAME=Your Company Name
```

## 🔧 การตั้งค่าบริการ

### Google Sheets API

1. ไปที่ [Google Cloud Console](https://console.cloud.google.com/)
2. สร้าง Project ใหม่
3. เปิดใช้งาน Google Sheets API
4. สร้าง Service Account
5. ดาวน์โหลด JSON key file
6. คัดลอก `client_email` และ `private_key` ไปใส่ใน `.env`
7. แชร์ Google Sheet ให้กับ Service Account email

**โครงสร้าง Google Sheets ที่ต้องการ:**

| Column | A | B | C | D | E | F | G | H | I | J |
|--------|---|---|---|---|---|---|---|---|---|---|
| Header | Timestamp | Name | Email | Phone | Company | Interest | Budget | Notes | Processed | Follow-up Date |
| Row 2+ | อัตโนมัติ | ชื่อลูกค้า | อีเมล | เบอร์โทร | บริษัท | สินค้าที่สนใจ | งบประมาณ | หมายเหตุ | TRUE/FALSE | YYYY-MM-DD |

### LINE OA

1. ไปที่ [LINE Developers Console](https://developers.line.biz/)
2. สร้าง Provider และ Channel (Messaging API)
3. คัดลอก Channel Access Token
4. เพิ่ม Bot เป็นเพื่อนและดึงเข้ากลุ่ม
5. ใช้ [LINE Bot Designer](https://developers.line.biz/console/) เพื่อหา Group ID

### Gmail

1. ไปที่ [Google Account Security](https://myaccount.google.com/security)
2. เปิด 2-Step Verification
3. สร้าง App Password สำหรับ "Mail"
4. คัดลอก password ไปใส่ใน `.env`

### OpenAI ChatGPT

1. ไปที่ [OpenAI Platform](https://platform.openai.com/)
2. สร้าง API Key
3. คัดลอกไปใส่ใน `.env`

### เพิ่มโบรชัวร์

วางไฟล์โบรชัวร์ (PDF) ใน folder `attachments/`:

```bash
cp /path/to/your/brochure.pdf sales-automation/attachments/brochure.pdf
```

## 🚀 การรันระบบ

### Development Mode

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

### รันด้วย PM2 (แนะนำสำหรับ Production)

```bash
# ติดตั้ง PM2
npm install -g pm2

# รันระบบ
pm2 start src/index.js --name sales-automation

# ดู logs
pm2 logs sales-automation

# ดูสถานะ
pm2 status

# รีสตาร์ท
pm2 restart sales-automation

# หยุด
pm2 stop sales-automation

# ลบ
pm2 delete sales-automation
```

## 📊 การทำงานของระบบ

### Workflow สำหรับลูกค้าใหม่

1. **ตรวจสอบทุก 1 นาที**: ระบบจะตรวจสอบ Google Sheets หาแถวที่ยังไม่ได้ประมวลผล (Processed = FALSE หรือว่าง)

2. **สร้างอีเมล**: ใช้ ChatGPT สร้างอีเมลต้อนรับที่ personalized ตามข้อมูลลูกค้า

3. **ส่งอีเมล**: ส่งอีเมลผ่าน Gmail พร้อมแนบโบรชัวร์

4. **แจ้งเตือน LINE**: ส่งการ์ดสวยงามแจ้งทีมขายผ่าน LINE OA

5. **ตั้ง Follow-up**: คำนวณวันที่ follow-up (3 วันถัดไป) และบันทึกใน Google Sheets

6. **อัพเดตสถานะ**: เปลี่ยน Processed เป็น TRUE

### Workflow สำหรับ Follow-up

1. **ตรวจสอบทุกวัน 09:00**: ระบบจะตรวจสอบว่าวันนี้มีลูกค้าที่ต้อง follow-up หรือไม่

2. **สร้างอีเมล Follow-up**: ใช้ ChatGPT สร้างอีเมลติดตาม

3. **ส่งอีเมล**: ส่งอีเมล follow-up ให้ลูกค้า

4. **แจ้งเตือน**: แจ้งทีมขายว่าส่งอีเมลไปแล้ว

## 🎯 ผลลัพธ์ที่ได้

- ⏱️ ลูกค้าใหม่เข้าสู่ระบบภายใน **1 นาที**
- 📧 ฝ่ายขายไม่ต้องพิมพ์อีเมลเอง **ประหยัดเวลา 80%**
- 💬 ทีมเห็นข้อมูลพร้อมใน LINE **Real-time notification**
- 📅 ระบบสร้าง Event ติดตามอัตโนมัติ **ไม่พลาดลูกค้า**

## 📝 Logs และ Monitoring

Logs จะถูกบันทึกใน folder `logs/`:

- `combined.log` - ทุก logs
- `error.log` - เฉพาะ errors

ดู logs real-time:

```bash
# ดู combined logs
tail -f logs/combined.log

# ดู error logs
tail -f logs/error.log
```

## 🔒 ความปลอดภัย

- ✅ ใช้ Service Account สำหรับ Google Sheets
- ✅ ไม่เก็บ API keys ใน code
- ✅ ใช้ Environment Variables
- ✅ แยก sensitive data ออกจาก git
- ✅ ใช้ App Password สำหรับ Gmail
- ✅ Error handling ครอบคลุม

## 🛠️ Troubleshooting

### ระบบไม่ส่งอีเมล

1. ตรวจสอบ Gmail App Password
2. ตรวจสอบว่าเปิด 2FA แล้ว
3. ดู logs ใน `logs/error.log`

### ระบบไม่แจ้ง LINE

1. ตรวจสอบ Channel Access Token
2. ตรวจสอบว่า Bot อยู่ในกลุ่มแล้ว
3. ตรวจสอบ Group ID

### ระบบไม่อ่าน Google Sheets

1. ตรวจสอบ Service Account Email
2. ตรวจสอบว่าแชร์ Google Sheet ให้ Service Account แล้ว
3. ตรวจสอบ Private Key format (ต้องมี \\n)

### ChatGPT ไม่ทำงาน

1. ตรวจสอบ API Key
2. ตรวจสอบ credits ใน OpenAI account
3. ระบบจะใช้ fallback template ถ้า ChatGPT ล้มเหลว

## 📈 การ Scale

ระบบนี้สามารถรองรับ:

- ✅ ลูกค้าหลายร้อยคนต่อวัน
- ✅ รัน 24/7 ไม่มีปัญหา
- ✅ Auto-retry เมื่อเกิด error
- ✅ Rate limiting สำหรับ API calls

## 🤝 การสนับสนุน

หากมีปัญหาหรือข้อสงสัย:

1. ตรวจสอบ logs ใน `logs/` folder
2. ตรวจสอบ environment variables
3. ตรวจสอบ API quotas

## 📄 License

MIT License - ใช้งานได้อย่างอิสระ

---

**สร้างด้วย ❤️ สำหรับทีมขายที่ต้องการเพิ่มประสิทธิภาพ**
