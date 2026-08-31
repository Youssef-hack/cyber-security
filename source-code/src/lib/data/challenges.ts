// ═══════════════ تحديات CTF — ساحة الأعلام ═══════════════
// ملاحظة: قيم الحمولات موثّقة بحساب فعلي (scripts/verify-ciphers.ts)

export type ChallengeCat = "تشفير" | "شبكات" | "استغلال" | "ويب" | "تحليل جنائي";
export type Difficulty = "سهل" | "متوسط" | "صعب" | "صعب جداً";

export interface Challenge {
  id: string;
  cat: ChallengeCat;
  title: string;
  pts: number;
  diff: Difficulty;
  solves: number;
  desc: string;
  payload?: string;
  hint: string;
  flag: string;
}

export const CAT_META: Record<ChallengeCat, { icon: string; color: string }> = {
  "تشفير": { icon: "key", color: "#38e8ff" },
  "شبكات": { icon: "network", color: "#00ff9d" },
  "استغلال": { icon: "bug", color: "#ff4d6b" },
  "ويب": { icon: "globe", color: "#ffb454" },
  "تحليل جنائي": { icon: "search", color: "#9aa7b5" },
};

export const DIFF_COLOR: Record<Difficulty, string> = {
  "سهل": "#00ff9d",
  "متوسط": "#ffb454",
  "صعب": "#ff4d6b",
  "صعب جداً": "#ff2e63",
};

export const CHALLENGES: Challenge[] = [
  {
    id: "b64",
    cat: "تشفير",
    title: "رسالة معترضة",
    pts: 100,
    diff: "سهل",
    solves: 412,
    desc: "اعترض فريق الرصد رسالة مشفّرة أثناء تمرين على الشبكة. يبدو أنها مجرد ترميز Base64 — فكّها واعرف ما بداخلها وقدّم ما تجده كعلم:",
    payload: "ZmxhZ3tiNHMzNjRfaTNfbjB0X2VuY3J5cHRpMG59",
    hint: "ترميز Base64 قابل للفك يدوياً، لكن يمكنك ببساطة استخدام أمر b64d في مختبر الطرفية.",
    flag: "flag{b4s364_i3_n0t_encrypti0n}",
  },
  {
    id: "ssh",
    cat: "شبكات",
    title: "البوابة 22",
    pts: 150,
    diff: "سهل",
    solves: 520,
    desc: 'أثناء فحصك لخادم تدريب، رصدت منفذاً مفتوحاً تشغّل عليه خدمة تسجيل الدخول عن بُعد الشهيرة SSH. ما رقم هذا المنفذ الافتراضي؟ قدّم العلم بالصيغة flag{ssh_الرقم}.',
    hint: "رقم المنفذ الافتراضي لـ SSH يحفظه كل مختبر أمن. إن نسيت — نفّذ أمر scan على أي هدف في مختبر الطرفية.",
    flag: "flag{ssh_22}",
  },
  {
    id: "rot13",
    cat: "تشفير",
    title: "القفزة الثلاثة عشر",
    pts: 150,
    diff: "سهل",
    solves: 388,
    desc: "حُوّلت رسالة التحدي بإزاحة جميع الحروف 13 موضعاً في الأبجدية. ما يبدو مشفراً هو أبسط مما تظن — أعد الإزاحة نفسها وستظهر الرسالة:",
    payload: "synt{ebg13_pbairefvba}",
    hint: "أمر rot13 في مختبر الطرفية يعيد النص كما كان — الإزاحة 13 عكسها نفسها.",
    flag: "flag{rot13_conversion}",
  },
  {
    id: "md5",
    cat: "تشفير",
    title: "بصمة مهجورة",
    pts: 200,
    diff: "متوسط",
    solves: 187,
    desc: "تسرّبت بصمة MD5 لكلمة مرور أحد المسؤولين أثناء تمرين: 5f4dcc3b5aa765d61d8327deb882cf99 — كلمة المرور نفسها هي محتوى العلم بالصيغة flag{كلمة_المرور}.",
    hint: "أمر decode في مختبر الطرفية يفك بصمات MD5 لكلمات المرور الشائعة، أو ابحث عنها في ملف hashes.txt.",
    flag: "flag{password}",
  },
  {
    id: "hex",
    cat: "تشفير",
    title: "لغة الآلة",
    pts: 200,
    diff: "متوسط",
    solves: 165,
    desc: "التُقط ملف غامض على أحد أنظمة التدريب يحتوي سلسلة سداسية فقط. كل بايتين متجاورين يمثلان حرفاً واحداً — حوّلها إلى نص مقروء:",
    payload: "666c61677b6865785f69735f656173797d",
    hint: "أمر hexd في مختبر الطرفية يحوّل السلاسل السداسية إلى نص فوراً.",
    flag: "flag{hex_is_easy}",
  },
  {
    id: "caesar",
    cat: "تشفير",
    title: "خِطاب قيصر",
    pts: 250,
    diff: "متوسط",
    solves: 142,
    desc: "عُثر على رسالة قديمة شُفّرت بشيفرة قيصر بإزاحة موجبة 7. رسائل قيصر لا تصمد طويلاً أمام التحليل — استرجع النص الأصلي:",
    payload: "mshn{jhlzhy_zopma_7}",
    hint: "أمر caesar في مختبر الطرفية مع إزاحة 7 يفكها مباشرة، أو جرّب كل الإزاحات بلا معامل.",
    flag: "flag{caesar_shift_7}",
  },
  {
    id: "term",
    cat: "استغلال",
    title: "الملف المخفي",
    pts: 250,
    diff: "متوسط",
    solves: 96,
    desc: "يتداول الطلاب أن أحد المتدربين ترك ملفاً مخفياً يحتوي علماً داخل مختبر الطرفية. تتذكر قاعدة لينكس: الملفات المخفية تبدأ بنقطة، ولا تظهر إلا إذا طلبتها صراحة.",
    hint: "الأمر ls وحده لن يكفي — جرّب ls -a ثم اقرأ ما تجده بالأمر cat.",
    flag: "flag{t3rm1n4l_m4st3r}",
  },
  {
    id: "sqli",
    cat: "ويب",
    title: "بيانات الدخول",
    pts: 250,
    diff: "متوسط",
    solves: 121,
    desc: 'نموذج تسجيل دخول في خادم التدريب يبني استعلامه بدمج نصي لمدخلاتك. ما الحمولة الكلاسيكية التي تجعل شرط الاستعلام صحيحاً دائماً وتعلّق فحص كلمة المرور؟ قدّمها كعلم بالصيغة: flag{or_1_equals_1} — إجابتك يجب أن تكتمل بالحمولة الشهيرة ذات المعنى "أو واحد يساوي واحداً".',
    hint: "اقتباس يغلق السلسلة، ثم شرط دائم، ثم شرطتان مائلتان للتعليق — بنفس الترتيب. راجع درس حقن SQL.",
    flag: "flag{or_1_equals_1}",
  },
  {
    id: "xss",
    cat: "ويب",
    title: "عين الفاحص",
    pts: 300,
    diff: "صعب",
    solves: 41,
    desc: "أخفى المدرّب علماً داخل هذه الصفحة نفسها، بعيداً عن العين المجردة، في عنصر مخفي ضمن شجرة HTML. فاحصو الأمن لا يكتفون بما يُعرض على الشاشة — افتح أدوات المطور وفتّش في عناصر الصفحة عن قيمة تحمل العلم.",
    hint: 'اضغط بزر الفأرة الأيمن في أي مكان بالصفحة واختر "فحص" (Inspect)، ثم ابحث في شجرة العناصر عن سمة مخفية تبدأ بـ data-',
    flag: "flag{xss_1n_sp3ct0r}",
  },
  {
    id: "jwt",
    cat: "ويب",
    title: "رمز مبهم",
    pts: 350,
    diff: "صعب",
    solves: 37,
    desc: "اعترضت جلسة تدريب رمز JWT يُمرر في ترويسات الطلبات. الرمز مكوّن من ثلاثة أجزاء مفصولة بنقاط — الجزء الأوسط يحمل الحمولة وهو مجرد Base64 لبيانات JSON. فكّه واعرف ما يحمله:",
    payload:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJmbGFnIjoiZmxhZ3tqd3RfcDR5bDA0ZF9sMzRrfSJ9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
    hint: "أمر jwt في مختبر الطرفية يفك الحمولة كاملة — أو انسخ الجزء الأوسط وفكه بـ b64d بعد تعويض - بـ + و _ بـ /",
    flag: "flag{jwt_p4yl04d_l34k}",
  },
  {
    id: "steg",
    cat: "تحليل جنائي",
    title: "الصورة الناطقة",
    pts: 400,
    diff: "صعب",
    solves: 28,
    desc: "حُمّلت على خادم التدريب صورة مشبوهة اسمها secret.jpg — حجمها أكبر من المتوقع وتصرفها غريب. الستيغانوغرافيا تخفي الرسائل في أبعد مما تظن، لكن كثير من المختبئين يتركون بصماتهم نصاً صريحاً داخل الملف. فحص الملف موجود في مختبر الطرفية.",
    hint: "أمر strings يفحص الملفات الثنائية ويستخرج كل السلاسل النصية القابلة للطباعة — جرّبه على secret.jpg",
    flag: "flag{st3g_h1dd3n_1n_pl41n_s1ght}",
  },
  {
    id: "xor",
    cat: "تشفير",
    title: "عملية حصرية",
    pts: 450,
    diff: "صعب جداً",
    solves: 19,
    desc: "فُكّت أسرار قناة اتصال مشبوهة وظهرت السلسلة السداسية التالية — نتاج عملية XOR متكررة بين رسالة نصية ومفتاح قصير. المفتاح هو الاسم الإنجليزي القصير لأكاديميتك (5 أحرف، صغيرة). فكّ الشيفرة:",
    payload: "05150302093b49103a431026105604500b1154100f4a1f",
    hint: "أمر xor في مختبر الطرفية يأخذ السلسلة والمفتاح: xor <hex> cyber — وفك XOR هو نفس التشفير.",
    flag: "flag{X0r_1s_r3v3rs1bl3}",
  },
  {
    id: "reverse",
    cat: "استغلال",
    title: "الخوارزمية المعكوسة",
    pts: 500,
    diff: "صعب جداً",
    solves: 11,
    desc: "استخرج فريق الاستجابة كوداً مشوّشاً من ذاكرة تطبيق مخترق. التعليق يقول إن قيمة المتغير s النهائية عند الطباعة هي العلم. تتبّع الكود خطوة خطوة بيدك — لا تنفذه:",
    payload:
      'let s = "}a4s_e0s_g5hw_0a{tnys";\ns = s.split("").reverse().join("");\ns = s.replace(/[a-z]/g, c =>\n  String.fromCharCode((c.charCodeAt(0) - 97 + 13) % 26 + 97));\nconsole.log(s); // العلم',
    hint: "الخطوة الأولى عكس السلسلة. الخطوة الثانية تحريك كل حرف صغير 13 موضعاً (تخيّلها rot13). نفّذ الذهن أو استخدم أوامر الطرفية بعد عكس النص.",
    flag: "flag{n0_ju5t_f0r_f4n}",
  },
];

export const CHALLENGE_COUNT = CHALLENGES.length;

export const TOTAL_CTF_PTS = CHALLENGES.reduce((s, c) => s + c.pts, 0);

export const findChallenge = (id: string) => CHALLENGES.find((c) => c.id === id);

// مقارنة مرنة للعلم: تجاهل الفراغات المحيطة وحالة الأحرف
export const flagMatch = (input: string, flag: string) =>
  input.trim().toLowerCase() === flag.trim().toLowerCase();
