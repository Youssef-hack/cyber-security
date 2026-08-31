# كود المصدر — الدرع السيبراني (CyberShield Academy)

مشروع Next.js 16 + TypeScript + Tailwind CSS 4.
النسخة الحالية مُصدَّرة كموقع ثابت بالكامل (output: "export") وتحفظ تقدم
المستخدم في localStorage عبر `src/lib/local-store.ts`.

## التشغيل المحلي

```bash
npm install        # أو: bun install
npm run dev        # خادم تطوير: http://localhost:3000
npm run build      # توليد الموقع الثابت في مجلد out/
npm run start      # معاينة النسخة الثابتة محلياً
```

> ملاحظة: بعد `npm install` قد تحتاج لإزالة سطور prisma من package.json
> أو تنفيذ `npx prisma generate` — عميل Prisma موجود للنسخة الخادمية فقط
> ولا يُستخدم في البناء الثابت.

## بنية المشروع

```
src/
├── app/
│   ├── layout.tsx          # الخطوط العربية (Changa / IBM Plex) + RTL
│   ├── page.tsx            # الهيكل الرئيسي: التنقل + الإقلاع + التخزين المحلي
│   └── globals.css         # الأنماط والشبكة والألوان النيون
├── components/cyber/
│   ├── context.tsx         # حالة التطبيق المشتركة (AppCtx)
│   ├── Dashboard.tsx       # لوحة التحكم + البث الحي SOC
│   ├── PathsView.tsx       # المسارات التعليمية الخمسة
│   ├── LessonView.tsx      # عرض الدرس + الاختبار + إكمال XP
│   ├── ChallengesView.tsx  # ساحة تحديات CTF (13 تحدياً)
│   ├── TerminalView.tsx    # مختبر الطرفية (28 أمراً + 9 مهام)
│   ├── LeaderboardView.tsx # لوحة الصدارة
│   ├── ProfileView.tsx     # الملف الشخصي (صورة من المعرض + الاسم + الاسم السري)
│   └── ui.tsx              # مكونات مشتركة (Panel, Toast, Avatar…)
└── lib/
    ├── local-store.ts      # ★ طبقة الحفظ المحلي (بديل الخادم)
    ├── server-state.ts     # (للنسخة الخادمية القديمة)
    └── data/
        ├── path-web.ts     # مسار اختراق الويب — 8 دروس
        ├── path-net.ts     # مسار أمن الشبكات — 6 دروس
        ├── path-linux.ts   # مسار لينكس — 6 دروس
        ├── path-crypto.ts  # مسار التشفير — 6 دروس
        ├── path-forensics.ts # مسار التحليل الجنائي — 4 دروس
        ├── challenges.ts   # تحديات CTF والأعلام
        ├── terminal.ts     # نظام ملفات الطرفية والمهام
        └── types.ts        # الأنواع المشتركة
legacy-server/              # مسارات API الخادمية القديمة (Prisma + SQLite)
prisma/schema.prisma        # مخطط قاعدة البيانات للنسخة الخادمية
scripts/verify-ciphers.ts   # تحقق من صحة حمولات التحديات
public/                     # الأصول الثابتة (favicon, _headers, _redirects)
```

## تعديل المحتوى

- **إضافة درس**: أضف كائناً إلى مصفوفة `lessons` في ملف المسار المناسب
  داخل `src/lib/data/` (المحتوى مصفوفة مقاطع: عنوان/نص/كود/تنبيه).
- **إضافة تحدٍّ**: أضف كائناً إلى `CHALLENGES` في `src/lib/data/challenges.ts`.
- **أوامر الطرفية**: عدّل `TerminalView.tsx` وسجل الملفات في `terminal.ts`.

بعد أي تعديل: `npm run build` ثم ارفع مجلد `out/` إلى استضافتك.
