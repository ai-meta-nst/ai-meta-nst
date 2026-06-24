# AI & Metaverse Innovation Center Website

ตอนนี้มีเวอร์ชัน Supabase แล้ว แนะนำใช้ไฟล์ [README_SUPABASE.md](D:/Users/poom/Desktop/เว็บไซต์ศุนย์/README_SUPABASE.md) เป็นคู่มือหลัก

ไฟล์ชุดเดิมด้านล่างเป็นเวอร์ชัน Google Apps Script เผื่ออยากเก็บไว้เทียบหรือย้อนกลับ

## ไฟล์ที่มี

- `Code.gs` ฝั่ง server อ่าน/เขียน Google Sheet, login admin, อัปโหลดรูปเข้า Drive
- `Index.html` หน้าเว็บ public และหน้า admin ในไฟล์เดียว

## วิธีติดตั้ง

1. เปิด [Google Apps Script](https://script.google.com/)
2. สร้างโปรเจกต์ใหม่
3. สร้างไฟล์ `Code.gs` แล้ววางเนื้อหาจากไฟล์นี้
4. สร้างไฟล์ HTML ชื่อ `Index` แล้ววางเนื้อหาจาก `Index.html`
5. กด Run ฟังก์ชัน `setupDatabase` หนึ่งครั้ง และอนุญาตสิทธิ์ Google Sheet / Drive
6. ไปที่ Deploy > New deployment > Web app
7. ตั้งค่า Execute as: `Me`
8. ตั้งค่า Who has access: `Anyone` หรือ `Anyone with the link`
9. เปิด URL ที่ได้จาก deployment

## ข้อมูลระบบ

- Google Sheet ID: `1Vs5O_WPX7Ep_AXqcrZC82n9L9ya1pG32_YFX8DjUpXs`
- Google Drive Folder ID: `1QXnXSh6HHRU5pvoG9GSnqxZOCQsw2GgZ`
- ผู้ดูแล: `admin`
- รหัสผ่าน: `petschool`

## การเข้าแอดมิน

- กดปุ่ม `ผู้ดูแล` บนหน้าเว็บ หรือเปิด Web App URL พร้อม `?admin=1`
- ตัวอย่าง: `https://script.google.com/macros/s/DEPLOYMENT_ID/exec?admin=1`

## สิ่งที่แอดมินแก้ได้

- ตั้งค่าเว็บไซต์ เช่น ชื่อศูนย์ ชื่อโรงเรียน คำโปรย และลิงก์ Facebook
- ข้อมูลติดต่อ
- ข่าวประชาสัมพันธ์
- หลักสูตรและกิจกรรม
- ผลงานนักเรียน
- แกลเลอรี
- บุคลากร/บริการ
- อัปโหลดรูปภาพเข้า Google Drive folder ที่กำหนด

## หมายเหตุความปลอดภัย

ระบบนี้ตั้งใจให้ใช้งานง่ายสำหรับเว็บโรงเรียน รหัสผ่านถูกเก็บใน `Code.gs` เพื่อความสะดวก ถ้าจะใช้งานระยะยาวควรเปลี่ยนรหัสผ่าน และจำกัดสิทธิ์ผู้แก้ไข Apps Script ให้เฉพาะผู้ดูแลจริงเท่านั้น
