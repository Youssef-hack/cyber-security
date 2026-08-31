"use client";

import { useMemo, useRef, useState } from "react";
import {
  Camera,
  Save,
  Trash2,
  Zap,
  BookOpen,
  Flag,
  Terminal,
  Lock,
  User,
  Fingerprint,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
} from "lucide-react";
import { PATHS, LESSON_COUNT, levelTitle, levelProgress } from "@/lib/data";
import { CHALLENGE_COUNT } from "@/lib/data/challenges";
import { TERM_TASK_COUNT } from "@/lib/data/terminal";
import { useApp, derive, type ClientState } from "./context";
import { Panel, Bar, UserAvatar } from "./ui";

// ===== الأوسمة =====
const ACHIEVEMENTS: {
  id: string;
  title: string;
  desc: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
  check: (s: ClientState, d: ReturnType<typeof derive>) => boolean;
}[] = [
  { id: "first-lesson", title: "الخطوة الأولى", desc: "أكمل أول درس", icon: BookOpen, color: "#00ff9d", check: (_s, d) => d.doneSet.size >= 1 },
  { id: "first-flag", title: "قارئ الشيفرة", desc: "حل أول تحدٍّ CTF", icon: Flag, color: "#ff4d6b", check: (_s, d) => d.solvedSet.size >= 1 },
  { id: "five-flags", title: "صائد أعلام", desc: "حل 5 تحديات", icon: Flag, color: "#ffb454", check: (_s, d) => d.solvedSet.size >= 5 },
  { id: "all-flags", title: "أسطورة CTF", desc: "حل جميع التحديات", icon: Flag, color: "#ff2e63", check: (_s, d) => d.solvedSet.size >= CHALLENGE_COUNT },
  { id: "path-master", title: "متقن المسار", desc: "أكمل مساراً كاملاً", icon: BookOpen, color: "#38e8ff", check: (_s, d) =>
      PATHS.some((p) => p.lessons.every((l) => d.doneSet.has(l.id))) },
  { id: "term-master", title: "جرّاح الطرفية", desc: "أنجز كل مهام الطرفية", icon: Terminal, color: "#00ff9d", check: (_s, d) => d.taskSet.size >= TERM_TASK_COUNT },
  { id: "lvl2", title: "متدرب", desc: "اجمع 1500 نقطة", icon: Zap, color: "#38e8ff", check: (s) => s.user.xp >= 1500 },
  { id: "lvl3", title: "ممارس", desc: "اجمع 3000 نقطة", icon: Zap, color: "#ffb454", check: (s) => s.user.xp >= 3000 },
  { id: "lvl5", title: "خبير", desc: "اجمع 6000 نقطة", icon: Zap, color: "#ff4d6b", check: (s) => s.user.xp >= 6000 },
  { id: "lvl7", title: "الأسطورة", desc: "اجمع 9000 نقطة", icon: Zap, color: "#ff2e63", check: (s) => s.user.xp >= 9000 },
  { id: "codename", title: "اسم حركي", desc: "حدد اسمك السري", icon: Fingerprint, color: "#38e8ff", check: (s) => s.user.secretName.length > 0 },
  { id: "face", title: "وجه معروف", desc: "أضف صورة شخصية", icon: User, color: "#00ff9d", check: (s) => !!s.user.avatar },
];

export default function ProfileView() {
  const app = useApp();
  const { state } = app;
  const d = useMemo(() => derive(state), [state]);
  const prog = levelProgress(state.user.xp);

  const [name, setName] = useState(state.user.name);
  const [secretName, setSecretName] = useState(state.user.secretName);
  const [showSecret, setShowSecret] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imgBusy, setImgBusy] = useState(false);
  const [nameErr, setNameErr] = useState("");
  const [snErr, setSnErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const dirty = name !== state.user.name || secretName !== state.user.secretName;

  const save = async () => {
    setNameErr("");
    setSnErr("");
    const n = name.trim();
    const sn = secretName.trim();
    if (n.length < 2 || n.length > 40) {
      setNameErr("الاسم يجب أن يكون بين حرفين و40 حرفاً");
      return;
    }
    if (sn && !/^[\w\u0600-\u06FF]{3,24}$/.test(sn)) {
      setSnErr("الاسم السري: 3-24 حرفاً — أحرف وأرقام وشرطة سفلية فقط");
      return;
    }
    setSaving(true);
    const ok = await app.saveProfile({ name: n, secretName: sn });
    setSaving(false);
    if (ok) app.toast("تم حفظ الملف الشخصي بنجاح", "ok");
  };

  // ===== رفع صورة من المعرض مع قصّ مربع وتصغير =====
  const onPickImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      app.toast("اختر ملف صورة صالح", "err");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      app.toast("الصورة كبيرة جداً — اختر صورة أصغر من 12MB", "err");
      return;
    }
    setImgBusy(true);
    const reader = new FileReader();
    reader.onerror = () => {
      setImgBusy(false);
      app.toast("تعذر قراءة الصورة", "err");
    };
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => {
        setImgBusy(false);
        app.toast("صيغة الصورة غير مدعومة", "err");
      };
      img.onload = async () => {
        try {
          const SIZE = 256;
          const canvas = document.createElement("canvas");
          canvas.width = SIZE;
          canvas.height = SIZE;
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("no ctx");
          // قصّ مربع من المنتصف (cover)
          const scale = Math.max(SIZE / img.width, SIZE / img.height);
          const w = img.width * scale;
          const h = img.height * scale;
          ctx.drawImage(img, (SIZE - w) / 2, (SIZE - h) / 2, w, h);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
          if (dataUrl.length > 800_000) {
            const smaller = canvas.toDataURL("image/jpeg", 0.6);
            const ok = await app.saveProfile({ avatar: smaller });
            if (!ok) throw new Error();
          } else {
            const ok = await app.saveProfile({ avatar: dataUrl });
            if (!ok) throw new Error();
          }
          app.toast("تم تحديث صورتك الشخصية", "ok");
        } catch {
          app.toast("تعذر حفظ الصورة — حاول صورة أخرى", "err");
        } finally {
          setImgBusy(false);
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const removeAvatar = async () => {
    setImgBusy(true);
    await app.saveProfile({ avatar: null });
    setImgBusy(false);
    app.toast("أُزيلت الصورة الشخصية", "info");
  };

  const unlocked = ACHIEVEMENTS.filter((a) => a.check(state, d)).length;
  const memberSince = new Date(state.user.createdAt).toLocaleDateString("ar", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="view-in max-w-4xl mx-auto">
      {/* بطاقة الهوية */}
      <Panel className="p-5 md:p-6 mb-4 relative overflow-hidden">
        <div
          className="absolute -top-24 -left-24 w-64 h-64 rounded-full blur-3xl opacity-[0.07] pointer-events-none"
          style={{ background: "#00ff9d" }}
        />
        <div className="flex flex-col sm:flex-row items-center gap-5">
          {/* الأفاتار + زر الكاميرا */}
          <div className="relative shrink-0">
            <UserAvatar
              name={state.user.name}
              avatar={state.user.avatar}
              size={104}
              className="shadow-lg shadow-black/40"
            />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={imgBusy}
              aria-label="تغيير الصورة من المعرض"
              className="absolute -bottom-1 -left-1 w-9 h-9 rounded-full bg-neon text-[#04110a] flex items-center justify-center border-4 border-panel hover:bg-[#5cffb4] active:scale-95 transition-all shadow-lg"
            >
              {imgBusy ? <Loader2 size={15} className="animate-spin" /> : <Camera size={16} />}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture={undefined}
              onChange={onPickImage}
              className="hidden"
              aria-hidden
            />
          </div>

          <div className="flex-1 text-center sm:text-right min-w-0">
            <h1 className="font-display text-xl md:text-2xl font-bold text-white truncate">
              {state.user.name}
            </h1>
            <div className="flex items-center gap-2 mt-1.5 flex-wrap justify-center sm:justify-start">
              <span className="text-[11px] font-semibold text-neon bg-neon/10 border border-neon/30 rounded-full px-2.5 py-0.5">
                {levelTitle(state.user.xp)}
              </span>
              {state.user.secretName ? (
                <span
                  dir={showSecret ? "ltr" : "rtl"}
                  className="font-mono text-[11px] text-ice bg-ice/10 border border-ice/30 rounded-full px-2.5 py-0.5 flex items-center gap-1.5"
                >
                  {showSecret ? state.user.secretName : "•".repeat(state.user.secretName.length)}
                  <button onClick={() => setShowSecret((s) => !s)} aria-label="إظهار/إخفاء الاسم السري">
                    {showSecret ? <EyeOff size={11} /> : <Eye size={11} />}
                  </button>
                </span>
              ) : (
                <span className="text-[11px] text-slate-600">لا اسم سري بعد</span>
              )}
            </div>
            <p className="text-[11px] text-slate-600 mt-2">متدرب منذ {memberSince}</p>

            {/* أزرار الصورة */}
            <div className="flex items-center gap-2 mt-3 justify-center sm:justify-start">
              <button
                onClick={() => fileRef.current?.click()}
                disabled={imgBusy}
                className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-neon border border-neon/40 rounded-lg px-3 py-1.5 hover:bg-neon/10 transition-colors disabled:opacity-50"
              >
                <ImagePlus size={13} />
                اختيار صورة من المعرض
              </button>
              {state.user.avatar && (
                <button
                  onClick={removeAvatar}
                  disabled={imgBusy}
                  className="inline-flex items-center gap-1.5 text-[11.5px] text-blood border border-blood/40 rounded-lg px-3 py-1.5 hover:bg-blood/10 transition-colors disabled:opacity-50"
                >
                  <Trash2 size={13} />
                  إزالة
                </button>
              )}
            </div>
          </div>

          {/* نقاط XP */}
          <div className="shrink-0 text-center px-4">
            <div className="font-display text-3xl font-bold text-gold flex items-center gap-1.5 justify-center">
              <Zap size={24} />
              {state.user.xp.toLocaleString("en-US")}
            </div>
            <p className="text-[10.5px] text-slate-500 mt-1">نقطة خبرة</p>
            <div className="mt-2 w-28">
              <Bar pct={prog.pct} color="#00ff9d" h={5} />
              <p className="text-[9.5px] text-slate-600 mt-1">
                {prog.remaining > 0 ? `بقي ${prog.remaining} للمستوى التالي` : "المستوى الأقصى"}
              </p>
            </div>
          </div>
        </div>
      </Panel>

      <div className="grid lg:grid-cols-2 gap-4 items-start">
        {/* تعديل البيانات */}
        <Panel className="p-4 md:p-5">
          <h2 className="font-display font-bold text-[15px] text-white flex items-center gap-2 mb-4">
            <User size={16} className="text-neon" />
            تعديل البيانات
          </h2>

          <label className="block text-[12px] text-slate-400 mb-1.5">الاسم الظاهر</label>
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setNameErr("");
            }}
            maxLength={40}
            placeholder="مثال: أحمد الفحص"
            className="w-full rounded-lg border border-line bg-panel2/70 px-3.5 py-2.5 text-[13.5px] text-white placeholder:text-slate-600 outline-none focus:border-neon/50 transition-colors"
          />
          {nameErr && <p className="text-[11px] text-blood mt-1.5">{nameErr}</p>}

          <div className="h-3.5" />

          <label className="block text-[12px] text-slate-400 mb-1.5 flex items-center gap-1.5">
            <Fingerprint size={13} className="text-ice" />
            الاسم السري (Codename)
          </label>
          <input
            dir="ltr"
            value={secretName}
            onChange={(e) => {
              setSecretName(e.target.value);
              setSnErr("");
            }}
            maxLength={24}
            placeholder="ghost_h4cker"
            className="w-full rounded-lg border border-line bg-panel2/70 px-3.5 py-2.5 font-mono text-[13.5px] text-white placeholder:text-slate-600 outline-none focus:border-ice/50 transition-colors text-left"
          />
          {snErr && <p className="text-[11px] text-blood mt-1.5">{snErr}</p>}
          <p className="text-[10.5px] text-slate-600 mt-1.5 leading-relaxed">
            اسم حركي يظهرك في الطرفية (whoami) وبجانب اسمك في لوحة الصدارة — من 3 إلى 24 حرفاً لاتينياً
            أو عربياً مع أرقام وشرطة سفلية
          </p>

          <button
            onClick={save}
            disabled={saving || !dirty}
            className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-neon text-[#04110a] text-[13px] font-bold px-4 py-2.5 hover:bg-[#5cffb4] active:scale-[0.99] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            {saving ? "جارٍ الحفظ..." : "حفظ التغييرات"}
          </button>
        </Panel>

        {/* الإحصائيات */}
        <Panel className="p-4 md:p-5">
          <h2 className="font-display font-bold text-[15px] text-white flex items-center gap-2 mb-4">
            <Zap size={16} className="text-gold" />
            سجل الإنجازات
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <MiniStat icon={<BookOpen size={16} />} label="دروس مكتملة" value={`${d.doneSet.size}/${LESSON_COUNT}`} color="#00ff9d" />
            <MiniStat icon={<Flag size={16} />} label="تحديات محلولة" value={`${d.solvedSet.size}/${CHALLENGE_COUNT}`} color="#ff4d6b" />
            <MiniStat icon={<Terminal size={16} />} label="مهام الطرفية" value={`${d.taskSet.size}/${TERM_TASK_COUNT}`} color="#38e8ff" />
            <MiniStat icon={<Lock size={16} />} label="أوسمة مفتوحة" value={`${unlocked}/${ACHIEVEMENTS.length}`} color="#ffb454" />
          </div>
        </Panel>
      </div>

      {/* الأوسمة */}
      <Panel className="p-4 md:p-5 mt-4">
        <h2 className="font-display font-bold text-[15px] text-white flex items-center gap-2 mb-4">
          <Lock size={16} className="text-gold" />
          الأوسمة
          <span className="text-[11px] text-slate-500 mr-auto">
            {unlocked} من {ACHIEVEMENTS.length} مفتوح
          </span>
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {ACHIEVEMENTS.map((a) => {
            const open = a.check(state, d);
            const Icon = a.icon;
            return (
              <div
                key={a.id}
                className={`rounded-xl border p-3.5 text-center transition-all ${
                  open ? "border-line bg-panel2/60 hover:border-slate-600" : "border-line/60 bg-panel/40 opacity-45"
                }`}
                style={open ? { borderColor: `${a.color}33`, background: `${a.color}08` } : undefined}
              >
                <span
                  className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2 border"
                  style={{
                    color: open ? a.color : "#475569",
                    borderColor: open ? `${a.color}33` : "#1b2733",
                    background: open ? `${a.color}10` : "#0d151f",
                  }}
                >
                  {open ? <Icon size={19} /> : <Lock size={17} />}
                </span>
                <p className={`text-[12px] font-bold ${open ? "text-white" : "text-slate-500"}`}>{a.title}</p>
                <p className="text-[10.5px] text-slate-600 mt-1 leading-relaxed">{a.desc}</p>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}

function MiniStat({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-line bg-panel2/50 p-3.5">
      <div className="flex items-center gap-2 mb-1.5" style={{ color }}>
        {icon}
        <span className="text-[11px] text-slate-500">{label}</span>
      </div>
      <p className="font-display text-lg font-bold text-white">{value}</p>
    </div>
  );
}
