// ═══════════════ مختبر الطرفية — البيانات والمهام ═══════════════

export interface TermTask {
  id: string;
  label: string;
  xp: number;
}

export const TERM_TASKS: TermTask[] = [
  { id: "t-scan", label: "نفّذ فحص المنافذ على الراوتر 192.168.1.1", xp: 150 },
  { id: "t-hidden", label: "اكتشف الملفات المخفية في نظام الملفات", xp: 100 },
  { id: "t-flag", label: "اقرأ العلم المخفي من الملف السري", xp: 250 },
  { id: "t-decode", label: "فك بصمة MD5 لكلمة مرور شائعة", xp: 200 },
  { id: "t-rot13", label: "فك رسالة ROT13 المعترضة في intercepted.txt", xp: 150 },
  { id: "t-hex", label: "فك الشيفرة السداسية في payload.bin", xp: 200 },
  { id: "t-jwt", label: "فك رمز JWT الموجود في token.txt", xp: 250 },
  { id: "t-strings", label: "استخرج السلاسل النصية من الصورة المشبوهة", xp: 250 },
  { id: "t-xor", label: "فك شيفرة XOR في cipher.txt بالمفتاح الصحيح", xp: 300 },
];

export const TERM_TASK_COUNT = TERM_TASKS.length;

export const findTermTask = (id: string) => TERM_TASKS.find((t) => t.id === id);

// ===== نظام الملفات الوهمي =====
export const FILES: Record<string, string> = {
  "readme.md":
    "# مختبرات الدرع السيبراني — بيئة تدريب معزولة\n" +
    "# جميع الأهداف والخدمات هنا وهمية لأغراض تعليمية فقط\n" +
    "# ابدأ بأمر help ثم جرّب: scan 192.168.1.1",
  "hashes.txt":
    "# بصمات من تمرين اليوم — فكها باستخدام: decode <بصمة>\n" +
    "5f4dcc3b5aa765d61d8327deb882cf99\n" +
    "202cb962ac59075b964b07152d234b70\n" +
    "098f6bcd4621d373cade4e832627b4f6\n" +
    "21232f297a57a5a743894a0e4a801fc3",
  "notes.txt":
    "- مراجعة درس CSRF قبل الاختبار القصير\n" +
    "- تدريب إضافي على مرشحات wireshark\n" +
    "- تذكير: الملفات المخفية في لينكس تبدأ بنقطة (.)\n" +
    "- فريق الرصد التقط صورة مشبوهة اسمها secret.jpg",
  "exploit.py":
    "# اختبار حقن SQL على خادم التدريب\n" +
    "import requests\n\n" +
    'target = "http://10.10.14.20/login"\n' +
    'payload = {"user": "admin", "pass": "OR-1eq-1"}\n\n' +
    "r = requests.post(target, data=payload)\n" +
    'print("status:", r.status_code)\n' +
    'print("length:", len(r.text))',
  "intercepted.txt":
    "# قناة غير مشفرة — رسالة اعترضها فريق الرصد:\n" +
    "synt{ebg13_pbairefvba}\n" +
    "# تبدو الإزاحة 13 موضعاً... استخدم أمر rot13",
  "payload.bin":
    "# محتوى سداسي غامض — كل بايتين = حرف واحد:\n" +
    "666c61677b6865785f69735f656173797d",
  "token.txt":
    "# رمز JWT مُعترض من ترويسة Authorization:\n" +
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmbGFnIjoiZmxhZ3tqd3RfcDR5bDA0ZF9sMzRrfSJ9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
  "cipher.txt":
    "# شيفرة XOR متكررة — المفتاح 5 أحرف: اسم الأكاديمية بالإنجليزية\n" +
    "05150302093b49103a431026105604500b1154100f4a1f",
  ".flag.txt":
    "flag{t3rm1n4l_m4st3r}\n\n" +
    "# علامة ممتازة يا فاحص! قدّم هذا العلم في ساحة تحديات CTF",
  "secret.jpg":
    "\u00ff\u00d8\u00ff\u00e0\u0000\u0010JFIF\u0000\u0001\u0001\u0001\u0000H\u0000H\u0000\u0000\u00ff\u00db\u0000C\u0000" +
    "\u0006\u0004\u0005\u0006\u0005\u0004\u0006\u0006\u0005\u0006\u0007\u0007\u0006\u0008\u000a\u0014" +
    "CREATOR: CyberShield Lab\u0000\u00ff\u00c0\u0000\u000b\u0008\u0000d\u0000d\u0001\u0001\u0011\u0000" +
    "\u0002\u0011\u0001\u0003\u0011\u0001st3g_check_v1\u0000\u00ff\u00c4\u0000\u001f\u0000\u0000" +
    "\u0001\u0005\u0001\u0001\u0001\u0001\u0001\u0001\u0000\u0000\u0000\u0000\u0000\u0000\u0000" +
    "flag{st3g_h1dd3n_1n_pl41n_s1ght}" +
    "\u0000\u0000\u0000\u00ff\u00da\u0000\u0008\u0001\u0001\u0000\u0000?\u0000\u00fb\u00b0\u009d" +
    "\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000" +
    "\u0000\u00ff\u00d9",
};

// ===== قاعدة بصمات MD5 المعروفة =====
export const MD5_DB: Record<string, string> = {
  "5f4dcc3b5aa765d61d8327deb882cf99": "password",
  "202cb962ac59075b964b07152d234b70": "123",
  "098f6bcd4621d373cade4e832627b4f6": "test",
  "21232f297a57a5a743894a0e4a801fc3": "admin",
};

export const COMMAND_LIST = [
  "help", "clear", "banner", "date", "echo", "whoami", "history",
  "ls", "cat", "find", "grep", "scan", "nmap", "ping", "decode",
  "b64d", "b64e", "rot13", "hexd", "caesar", "jwt", "xor",
  "strings", "file", "sudo", "ssh", "hydra", "john",
];

export const QUICK_CMDS = ["help", "ls -a", "scan 192.168.1.1", "decode 5f4dcc3b5aa765d61d8327deb882cf99"];

// ===== أهداف المسح الوهمي =====
export interface ScanTarget {
  host: string;
  name: string;
  ports: { port: number; svc: string; ver: string }[];
}

export const SCAN_TARGETS: ScanTarget[] = [
  {
    host: "192.168.1.1",
    name: "router.lab",
    ports: [
      { port: 22, svc: "ssh", ver: "OpenSSH 9.2p1" },
      { port: 53, svc: "domain", ver: "dnsmasq 2.89" },
      { port: 80, svc: "http", ver: "lighttpd 1.4.69" },
      { port: 443, svc: "https", ver: "lighttpd 1.4.69" },
      { port: 1900, svc: "upnp", ver: "MiniUPnPd 2.2.4" },
      { port: 8080, svc: "http-proxy", ver: "squid 5.7" },
    ],
  },
  {
    host: "10.10.14.20",
    name: "vulnerable-app",
    ports: [
      { port: 22, svc: "ssh", ver: "OpenSSH 8.9p1" },
      { port: 80, svc: "http", ver: "nginx 1.18.0" },
      { port: 3306, svc: "mysql", ver: "MySQL 8.0.36" },
      { port: 5000, svc: "http", ver: "Werkzeug 3.0.1 (Flask)" },
    ],
  },
  {
    host: "127.0.0.1",
    name: "localhost",
    ports: [
      { port: 22, svc: "ssh", ver: "OpenSSH 9.6p1" },
      { port: 80, svc: "http", ver: "Apache 2.4.58" },
      { port: 443, svc: "https", ver: "Apache 2.4.58" },
    ],
  },
];

// سجل الأحداث الحيّة للوحة التحكم
export const FEED_POOL: { lv: string; t: string }[] = [
  { lv: "INFO", t: "اكتمل النسخ الاحتياطي لقاعدة بيانات المختبر" },
  { lv: "OK", t: "تم تحديث قواعد جدار الحماية إلى الإصدار 2024.11" },
  { lv: "WARN", t: "ارتفاع استهلاك المعالج في حاوية wireshark-lab" },
  { lv: "ALERT", t: "محاولة تسجيل دخول فاشلة متكررة من 185.220.101.4" },
  { lv: "SCAN", t: "بدأ فحص منافذ جديد على الشبكة 10.10.14.0/24" },
  { lv: "INFO", t: "انضمام طالب جديد إلى مسار أمن الشبكات" },
  { lv: "ALERT", t: "رصد محاولة حقن SQL على خادم التدريب vulnerable-app" },
  { lv: "OK", t: "اجتاز 3 طلاب تحدي «الملف المخفي» بنجاح" },
  { lv: "INFO", t: "جلسة طرفية جديدة: pts/3 من شبكة التدريب" },
  { lv: "WARN", t: "انتهاء صلاحية شهادة lab.cybershield بعد 14 يوماً" },
  { lv: "OK", t: "تم تصحيح تمرين XSS وإضافة حمولات جديدة" },
  { lv: "ALERT", t: "فشل محاولة تصعيد صلاحيات sudo — سُجّلت كحادثة" },
  { lv: "SCAN", t: "رصد مسح UDP بطيء على منافذ DNS وSNMP" },
  { lv: "OK", t: "فكّ متدرب شيفرة XOR بعد 19 محاولة — رقم قياسي" },
];

export const FEED_COLORS: Record<string, string> = {
  INFO: "#38e8ff",
  OK: "#00ff9d",
  WARN: "#ffb454",
  ALERT: "#ff4d6b",
  SCAN: "#9aa7b5",
};

// منافسو لوحة الصدارة (بيانات تدريب)
export const RIVALS: { name: string; pts: number; trend: number }[] = [
  { name: "ليان الحربي", pts: 9200, trend: 2 },
  { name: "عمر الشمري", pts: 8500, trend: 1 },
  { name: "سارة القحطاني", pts: 7900, trend: -1 },
  { name: "خالد العتيبي", pts: 7300, trend: 3 },
  { name: "نورة الدوسري", pts: 6600, trend: 0 },
  { name: "طارق المالكي", pts: 5900, trend: -2 },
  { name: "ريم السبيعي", pts: 5200, trend: 1 },
  { name: "عبدالله الغامدي", pts: 4500, trend: -1 },
  { name: "هند الزهراني", pts: 3800, trend: 2 },
  { name: "فيصل المطيري", pts: 3100, trend: 0 },
  { name: "دانة العنزي", pts: 2400, trend: 1 },
  { name: "ماجد الشهري", pts: 1700, trend: -1 },
  { name: "لمى الجابر", pts: 1000, trend: 0 },
];

export const AV_COLORS = ["#00ff9d", "#38e8ff", "#ff4d6b", "#ffb454", "#9aa7b5"];

export const avColor = (name: string) =>
  AV_COLORS[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % AV_COLORS.length];
