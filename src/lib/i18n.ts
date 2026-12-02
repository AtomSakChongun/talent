// UI text in each language. English is the source: Thai must have every key.
const en = {
  "nav.main": "Main",
  "nav.dashboard": "Dashboard",
  "nav.talent": "Talent Profiles",
  "nav.projects": "Project Requirements",
  "nav.assignments": "Team Assignments",
  "nav.myAssignments": "My Assignments",
  "nav.myProfile": "My Profile",
  "nav.open": "Open navigation",
  "nav.close": "Close navigation",
  "nav.awaiting": "{count} awaiting response",
  "nav.logout": "Log out",
  "shell.skip": "Skip to content",
  "shell.quickAdd": "Quick add",
  "lang.switch": "เปลี่ยนเป็นภาษาไทย",
  "load.projects": "projects",
  "load.assignments": "assignments",
  "load.both": "projects and assignments",
  "load.title": "Couldn’t load {what}.",
  "load.body":
    "What’s shown may be missing or out of date. If this keeps happening, sign in again.",
  "load.retry": "Try again",
  "load.loading": "Loading…",
  "notifications.title": "Notifications",
  "notifications.unread": "Notifications, {count} unread",
  "notifications.empty":
    "You’re all caught up. Assignment updates and skill requests appear here.",
  "login.about": "About TalentMatch",
  "login.headline": "Staff every project with",
  "login.headlineMark": "the people who fit.",
  "login.story":
    "TalentMatch ranks your whole team by the skills a project needs and who’s free right now, and shows you why.",
  "login.foot": "{company} internal tool · @{domain} accounts only",
  "login.title": "Sign in",
  "login.useWorkEmail": "Use your @{domain} work email.",
  "login.enterEmail": "Enter your work email.",
  "login.email": "Work email",
  "login.password": "Password",
  "login.show": "Show",
  "login.hide": "Hide",
  "login.showPassword": "Show password",
  "login.hidePassword": "Hide password",
  "login.submit": "Sign in",
  "login.submitting": "Signing in…",
  "login.help": "Forgot your password? Ask your manager or IT to reset it.",
};

export type MessageKey = keyof typeof en;

const th: Record<MessageKey, string> = {
  "nav.main": "เมนูหลัก",
  "nav.dashboard": "แดชบอร์ด",
  "nav.talent": "โปรไฟล์พนักงาน",
  "nav.projects": "ความต้องการโปรเจกต์",
  "nav.assignments": "งานของทีม",
  "nav.myAssignments": "งานของฉัน",
  "nav.myProfile": "โปรไฟล์ของฉัน",
  "nav.open": "เปิดเมนู",
  "nav.close": "ปิดเมนู",
  "nav.awaiting": "รอตอบกลับ {count} รายการ",
  "nav.logout": "ออกจากระบบ",
  "shell.skip": "ข้ามไปที่เนื้อหา",
  "shell.quickAdd": "เพิ่มด่วน",
  "lang.switch": "Switch to English",
  "load.projects": "โปรเจกต์",
  "load.assignments": "งานที่มอบหมาย",
  "load.both": "โปรเจกต์และงานที่มอบหมาย",
  "load.title": "โหลด{what}ไม่สำเร็จ",
  "load.body": "ข้อมูลที่แสดงอาจไม่ครบหรือไม่เป็นปัจจุบัน ถ้ายังเกิดขึ้นอีก ให้ลองเข้าสู่ระบบใหม่",
  "load.retry": "ลองอีกครั้ง",
  "load.loading": "กำลังโหลด…",
  "notifications.title": "การแจ้งเตือน",
  "notifications.unread": "การแจ้งเตือน ยังไม่ได้อ่าน {count} รายการ",
  "notifications.empty":
    "ไม่มีอะไรใหม่ ความคืบหน้าของงานและคำขอเพิ่มระดับ skill จะแสดงที่นี่",
  "login.about": "เกี่ยวกับ TalentMatch",
  "login.headline": "จัดคนเข้าทุกโปรเจกต์ด้วย",
  "login.headlineMark": "คนที่ใช่",
  "login.story":
    "TalentMatch จัดอันดับทุกคนในทีมตาม skill ที่โปรเจกต์ต้องการและใครที่ว่างอยู่ตอนนี้ พร้อมบอกเหตุผล",
  "login.foot": "เครื่องมือภายในของ {company} · เฉพาะบัญชี @{domain}",
  "login.title": "เข้าสู่ระบบ",
  "login.useWorkEmail": "ใช้อีเมลบริษัท @{domain}",
  "login.enterEmail": "กรอกอีเมลบริษัท",
  "login.email": "อีเมลบริษัท",
  "login.password": "รหัสผ่าน",
  "login.show": "แสดง",
  "login.hide": "ซ่อน",
  "login.showPassword": "แสดงรหัสผ่าน",
  "login.hidePassword": "ซ่อนรหัสผ่าน",
  "login.submit": "เข้าสู่ระบบ",
  "login.submitting": "กำลังเข้าสู่ระบบ…",
  "login.help": "ลืมรหัสผ่าน? ติดต่อหัวหน้าหรือฝ่าย IT ให้รีเซ็ตให้",
};

export const LOCALES = ["en", "th"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "tm_locale";

const MESSAGES: Record<Locale, Record<MessageKey, string>> = { en, th };

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale);
}

/** `translate("th", "nav.awaiting", { count: 2 })` → "รอตอบกลับ 2 รายการ" */
export function translate(
  locale: Locale,
  key: MessageKey,
  params?: Record<string, string | number>,
) {
  return MESSAGES[locale][key].replace(/\{(\w+)\}/g, (match, name: string) =>
    params && name in params ? String(params[name]) : match,
  );
}
