# วิธีนำเว็บไปใช้กับ Supabase

ชุดนี้เปลี่ยนจาก Google Apps Script เป็นเว็บ React + Supabase แล้ว

## 1. สร้างโปรเจกต์ Supabase

1. เข้า https://supabase.com/
2. กด `New project`
3. ตั้งชื่อโปรเจกต์ เช่น `ai-metaverse-center`
4. เลือก region ใกล้ไทย เช่น Singapore ถ้ามี
5. รอให้โปรเจกต์สร้างเสร็จ

## 2. สร้างตาราง ฐานข้อมูล และ Storage

1. ใน Supabase ไปที่ `SQL Editor`
2. กด `New query`
3. คัดลอกโค้ดจากไฟล์ [supabase/schema.sql](D:/Users/poom/Desktop/เว็บไซต์ศุนย์/supabase/schema.sql)
4. วางลงใน SQL Editor
5. กด `Run`

สิ่งที่ SQL นี้สร้างให้:

- ตาราง `site_settings`
- ตาราง `contacts`
- ตาราง `news`
- ตาราง `courses`
- ตาราง `projects`
- ตาราง `gallery`
- ตาราง `staff`
- ตาราง `profiles`
- Storage bucket ชื่อ `website-images`
- RLS policies สำหรับ public และ admin
- ข้อมูลตัวอย่างเริ่มต้น

## 3. สร้างบัญชีแอดมิน

1. ไปที่ `Authentication` > `Users`
2. กด `Add user`
3. ใส่อีเมลแอดมิน เช่น `admin@petschool.local`
4. ตั้งรหัสผ่าน เช่น `petschool`
5. กดสร้าง user
6. ไปที่ `Table Editor` > `profiles`
7. หา user ที่เพิ่งสร้าง
8. ตั้งค่า `is_admin` เป็น `true`

ต่อไปเวลาเข้าแอดมิน ให้ใช้ email/password นี้ ไม่ใช่ username แบบ Google Script

## 4. เอาค่า Supabase API มาใส่เว็บ

1. ไปที่ `Project Settings` > `API`
2. คัดลอก `Project URL`
3. คัดลอก `anon public` key
4. ในโฟลเดอร์เว็บ ให้สร้างไฟล์ชื่อ `.env`
5. วางตามตัวอย่างนี้:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

ดูตัวอย่างได้จากไฟล์ [.env.example](D:/Users/poom/Desktop/เว็บไซต์ศุนย์/.env.example)

## 5. เปิดเว็บในเครื่อง

ติดตั้ง Node.js ก่อน ถ้ายังไม่มี

จากนั้นเปิด Terminal ในโฟลเดอร์นี้:

```bash
npm install
npm run dev
```

เปิด URL ที่แสดงใน Terminal ปกติคือ:

```text
http://localhost:5173
```

หน้าแอดมิน:

```text
http://localhost:5173/#admin
```

## 6. Deploy ขึ้นออนไลน์

แนะนำใช้ Vercel หรือ Netlify

### Vercel

1. เอาโฟลเดอร์นี้ขึ้น GitHub
2. เข้า https://vercel.com/
3. กด `Add New Project`
4. เลือก repo นี้
5. เพิ่ม Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. กด Deploy

### Netlify

1. เข้า https://netlify.com/
2. เลือก `Add new site`
3. เลือก repo นี้
4. Build command:

```text
npm run build
```

5. Publish directory:

```text
dist
```

6. เพิ่ม Environment Variables เหมือนกัน

## 7. การใช้งานแอดมิน

เปิดหน้าเว็บแล้วกด `ผู้ดูแล` หรือเข้า:

```text
/#admin
```

ในหน้าแอดมินแก้ได้:

- ตั้งค่าเว็บไซต์
- ข้อมูลติดต่อ
- ข่าวประชาสัมพันธ์
- หลักสูตรและกิจกรรม
- ผลงานนักเรียน
- แกลเลอรี
- บุคลากร/บริการ
- อัปโหลดรูปภาพเข้า Supabase Storage

## หมายเหตุ

- ถ้ายังไม่ได้ใส่ `.env` เว็บจะแสดงข้อมูลตัวอย่าง
- ถ้า login ได้แต่แก้ข้อมูลไม่ได้ ให้เช็กว่า `profiles.is_admin` เป็น `true`
- ถ้าอัปโหลดรูปไม่ได้ ให้เช็กว่า bucket `website-images` ถูกสร้างแล้วจาก SQL
- อย่าใช้ `service_role` key ใน frontend เด็ดขาด ใช้เฉพาะ `anon public` key เท่านั้น
