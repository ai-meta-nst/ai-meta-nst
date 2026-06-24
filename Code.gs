const CONFIG = {
  SPREADSHEET_ID: '1Vs5O_WPX7Ep_AXqcrZC82n9L9ya1pG32_YFX8DjUpXs',
  DRIVE_FOLDER_ID: '1QXnXSh6HHRU5pvoG9GSnqxZOCQsw2GgZ',
  ADMIN_USER: 'admin',
  ADMIN_PASS: 'petschool',
  TOKEN_TTL_SECONDS: 21600
};

const SCHEMA = {
  settings: ['key', 'value'],
  news: ['id', 'title', 'summary', 'date', 'status', 'imageUrl', 'imageFileId', 'createdAt', 'updatedAt'],
  courses: ['id', 'title', 'level', 'hours', 'startDate', 'summary', 'status', 'imageUrl', 'imageFileId', 'createdAt', 'updatedAt'],
  projects: ['id', 'title', 'date', 'student', 'summary', 'category', 'imageUrl', 'imageFileId', 'createdAt', 'updatedAt'],
  gallery: ['id', 'title', 'caption', 'imageUrl', 'imageFileId', 'createdAt', 'updatedAt'],
  staff: ['id', 'name', 'role', 'bio', 'imageUrl', 'imageFileId', 'createdAt', 'updatedAt'],
  contacts: ['key', 'value']
};

function doGet(e) {
  setupDatabase_();
  const template = HtmlService.createTemplateFromFile('Index');
  template.initialPage = (e && e.parameter && e.parameter.admin) ? 'admin' : 'home';
  return template
    .evaluate()
    .setTitle('AI & Metaverse Innovation Center')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function getSiteData() {
  setupDatabase_();
  return {
    settings: keyValueSheet_('settings'),
    contacts: keyValueSheet_('contacts'),
    news: table_('news').filter(row => row.status !== 'ซ่อน').sort(sortDateDesc_),
    courses: table_('courses').filter(row => row.status !== 'ซ่อน'),
    projects: table_('projects').sort(sortDateDesc_),
    gallery: table_('gallery'),
    staff: table_('staff')
  };
}

function setupDatabase() {
  setupDatabase_();
  return 'Database is ready';
}

function loginAdmin(username, password) {
  Utilities.sleep(250);
  if (username !== CONFIG.ADMIN_USER || password !== CONFIG.ADMIN_PASS) {
    throw new Error('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
  }
  const token = Utilities.getUuid();
  CacheService.getScriptCache().put('admin_' + token, '1', CONFIG.TOKEN_TTL_SECONDS);
  return { token, expiresIn: CONFIG.TOKEN_TTL_SECONDS };
}

function getAdminData(token) {
  requireAdmin_(token);
  setupDatabase_();
  return {
    settings: table_('settings'),
    contacts: table_('contacts'),
    news: table_('news').sort(sortDateDesc_),
    courses: table_('courses'),
    projects: table_('projects').sort(sortDateDesc_),
    gallery: table_('gallery'),
    staff: table_('staff')
  };
}

function saveRecord(token, sheetName, record) {
  requireAdmin_(token);
  assertSheet_(sheetName);
  const headers = SCHEMA[sheetName];
  const sh = sheet_(sheetName);
  const now = new Date().toISOString();
  const data = sh.getDataRange().getValues();
  const keyName = headers[0];
  const key = record[keyName] || Utilities.getUuid();
  const rowIndex = data.findIndex((row, index) => index > 0 && String(row[0]) === String(key));
  const existing = rowIndex > 0 ? rowToObject_(headers, data[rowIndex]) : {};
  const next = Object.assign({}, existing, record, { [keyName]: key });

  if (headers.includes('createdAt') && !next.createdAt) next.createdAt = now;
  if (headers.includes('updatedAt')) next.updatedAt = now;

  const values = headers.map(header => next[header] || '');
  if (rowIndex > 0) {
    sh.getRange(rowIndex + 1, 1, 1, headers.length).setValues([values]);
  } else {
    sh.appendRow(values);
  }
  return { ok: true, record: next };
}

function deleteRecord(token, sheetName, id) {
  requireAdmin_(token);
  assertSheet_(sheetName);
  if (sheetName === 'settings' || sheetName === 'contacts') {
    throw new Error('รายการตั้งค่าลบไม่ได้ ให้แก้ไขค่าแทน');
  }
  const sh = sheet_(sheetName);
  const data = sh.getDataRange().getValues();
  const rowIndex = data.findIndex((row, index) => index > 0 && String(row[0]) === String(id));
  if (rowIndex < 1) throw new Error('ไม่พบรายการที่ต้องการลบ');
  sh.deleteRow(rowIndex + 1);
  return { ok: true };
}

function uploadImage(token, payload) {
  requireAdmin_(token);
  if (!payload || !payload.dataUrl || !payload.name) throw new Error('ไม่พบไฟล์อัปโหลด');
  const match = String(payload.dataUrl).match(/^data:(.+);base64,(.+)$/);
  if (!match) throw new Error('รูปแบบไฟล์ไม่ถูกต้อง');
  const contentType = match[1];
  const bytes = Utilities.base64Decode(match[2]);
  const safeName = String(payload.name).replace(/[\\/:*?"<>|]/g, '-');
  const blob = Utilities.newBlob(bytes, contentType, Date.now() + '-' + safeName);
  const file = DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID).createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return {
    fileId: file.getId(),
    url: 'https://drive.google.com/uc?export=view&id=' + file.getId(),
    name: file.getName()
  };
}

function setupDatabase_() {
  Object.keys(SCHEMA).forEach(name => {
    const sh = sheet_(name);
    const headers = SCHEMA[name];
    if (sh.getLastRow() === 0) {
      sh.appendRow(headers);
    } else {
      const current = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), headers.length)).getValues()[0];
      if (headers.some((header, index) => current[index] !== header)) {
        sh.getRange(1, 1, 1, headers.length).setValues([headers]);
      }
    }
  });
  seedIfEmpty_();
}

function seedIfEmpty_() {
  const seed = {
    settings: [
      ['siteName', 'AI & Metaverse Innovation Center'],
      ['thaiName', 'ศูนย์นวัตกรรมปัญญาประดิษฐ์'],
      ['schoolName', 'โรงเรียนสาธิตเทศบาลวัดเพชรจริก เทศบาลนครนครศรีธรรมราช'],
      ['heroTitle', 'AI & Metaverse Innovation Center'],
      ['heroSubtitle', 'พื้นที่เรียนรู้ปัญญาประดิษฐ์ หุ่นยนต์ และโลกเสมือนจริงสำหรับนักเรียน ครู และชุมชน'],
      ['facebookUrl', 'https://web.facebook.com/profile.php?id=61580339900120']
    ],
    contacts: [
      ['address', 'โรงเรียนสาธิตเทศบาลวัดเพชรจริก เทศบาลนครนครศรีธรรมราช'],
      ['phone', '075-356-999 ต่อ 1234'],
      ['email', 'ai.center@nakhoncity.go.th'],
      ['openHours', 'จันทร์-ศุกร์ 08:30-16:30 น.']
    ],
    news: [
      [Utilities.getUuid(), 'เปิดอบรมหลักสูตร AI for Students รุ่นที่ 5', 'รับสมัครนักเรียนที่สนใจ AI พื้นฐานและการเขียนโปรแกรม', '2026-06-20', 'เผยแพร่', '', '', new Date().toISOString(), new Date().toISOString()],
      [Utilities.getUuid(), 'นักเรียนคว้ารางวัลระดับประเทศ', 'ทีมโครงงาน AI ของศูนย์ได้รับรางวัลจากเวทีนวัตกรรมเยาวชน', '2026-06-18', 'เผยแพร่', '', '', new Date().toISOString(), new Date().toISOString()],
      [Utilities.getUuid(), 'กิจกรรม Workshop Metaverse', 'ทดลองสร้างโลกเสมือนด้วย VR/AR สำหรับนักเรียนมัธยม', '2026-06-15', 'เผยแพร่', '', '', new Date().toISOString(), new Date().toISOString()]
    ],
    courses: [
      [Utilities.getUuid(), 'AI for Students', 'มัธยมต้น - ปลาย', '12 ชั่วโมง', '2026-07-05', 'พื้นฐานปัญญาประดิษฐ์และการเขียนโปรแกรม', 'เปิดรับสมัคร', '', '', new Date().toISOString(), new Date().toISOString()],
      [Utilities.getUuid(), 'Robotics & IoT', 'มัธยมต้น - ปลาย', '18 ชั่วโมง', '2026-07-12', 'หุ่นยนต์และระบบสมองกลเชื่อมต่ออัจฉริยะ', 'เปิดรับสมัคร', '', '', new Date().toISOString(), new Date().toISOString()],
      [Utilities.getUuid(), 'Metaverse Creator', 'มัธยมปลาย', '15 ชั่วโมง', '2026-07-19', 'สร้างโลกเสมือนจริงด้วยเครื่องมือ 3D/VR', 'เปิดรับสมัคร', '', '', new Date().toISOString(), new Date().toISOString()],
      [Utilities.getUuid(), 'AI for Teachers', 'ครูและบุคลากร', '6 ชั่วโมง', '2026-07-26', 'ประยุกต์ใช้ AI เพื่อการจัดการเรียนรู้', 'เปิดรับสมัคร', '', '', new Date().toISOString(), new Date().toISOString()]
    ],
    projects: [
      [Utilities.getUuid(), 'AI Pose Analysis', '2026-06-20', 'ทีมนักเรียน ม.4', 'ระบบวิเคราะห์ท่าทางด้วยคอมพิวเตอร์วิทัศน์', 'AI', '', '', new Date().toISOString(), new Date().toISOString()],
      [Utilities.getUuid(), 'Smart Farm IoT', '2026-06-18', 'ชมรมหุ่นยนต์', 'แปลงเกษตรอัจฉริยะควบคุมผ่านเซนเซอร์', 'IoT', '', '', new Date().toISOString(), new Date().toISOString()],
      [Utilities.getUuid(), 'VR Environment', '2026-06-15', 'ทีม Metaverse', 'ห้องเรียนเสมือนจริงสำหรับการเรียนรู้แบบมีส่วนร่วม', 'VR', '', '', new Date().toISOString(), new Date().toISOString()]
    ],
    gallery: [
      [Utilities.getUuid(), 'กิจกรรมห้องเรียน AI', 'ภาพบรรยากาศการเรียนรู้ในศูนย์', '', '', new Date().toISOString(), new Date().toISOString()],
      [Utilities.getUuid(), 'นิทรรศการนวัตกรรม', 'ผลงานนักเรียนและกิจกรรมเผยแพร่', '', '', new Date().toISOString(), new Date().toISOString()]
    ],
    staff: [
      [Utilities.getUuid(), 'ทีมงานศูนย์นวัตกรรม', 'ผู้ดูแลหลักสูตรและกิจกรรม', 'สนับสนุนการเรียนรู้ AI, Robotics, IoT และ Metaverse', '', '', new Date().toISOString(), new Date().toISOString()]
    ]
  };

  Object.keys(seed).forEach(name => {
    const sh = sheet_(name);
    if (sh.getLastRow() <= 1) {
      sh.getRange(2, 1, seed[name].length, seed[name][0].length).setValues(seed[name]);
    }
  });
}

function sheet_(name) {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  return ss.getSheetByName(name) || ss.insertSheet(name);
}

function assertSheet_(name) {
  if (!SCHEMA[name]) throw new Error('ไม่รองรับชีตนี้');
}

function table_(name) {
  const sh = sheet_(name);
  const values = sh.getDataRange().getDisplayValues();
  if (values.length < 2) return [];
  const headers = values[0];
  return values.slice(1).filter(row => row.some(Boolean)).map(row => rowToObject_(headers, row));
}

function keyValueSheet_(name) {
  return table_(name).reduce((map, row) => {
    map[row.key] = row.value;
    return map;
  }, {});
}

function rowToObject_(headers, row) {
  return headers.reduce((obj, header, index) => {
    obj[header] = row[index] || '';
    return obj;
  }, {});
}

function requireAdmin_(token) {
  if (!token || CacheService.getScriptCache().get('admin_' + token) !== '1') {
    throw new Error('กรุณาเข้าสู่ระบบผู้ดูแลอีกครั้ง');
  }
}

function sortDateDesc_(a, b) {
  return String(b.date || b.startDate || b.createdAt).localeCompare(String(a.date || a.startDate || a.createdAt));
}
