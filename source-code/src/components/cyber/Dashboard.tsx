"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Zap,
  BookOpen,
  Flag,
  Terminal,
  ArrowRight,
  Trophy,
  Activity,
  ChevronLeft,
  ShieldCheck,
} from "lucide-react";
import { PATHS, LESSON_COUNT, levelTitle, levelProgress } from "@/lib/data";
import { CHALLENGE_COUNT, CHALLENGES } from "@/lib/data/challenges";
import { TERM_TASK_COUNT, FEED_POOL, FEED_COLORS, RIVALS } from "@/lib/data/terminal";
import { useApp, derive } from "./context";
import { Panel, Bar, DataIcon, UserAvatar, CountUp } from "./ui";

interface FeedItem {
  id: number;
  lv: string;
  t: string;
  time: string;
}

export default function Dashboard() {
  const app = useApp();
  const { state } = app;
  const d = useMemo(() => derive(state), [state]);

  const lessonsDone = d.doneSet.size;
  const challengesDone = d.solvedSet.size;
  const tasksDone = d.taskSet.size;
  const prog = levelProgress(state.user.xp);

  // الدرس التالي المقترح
  let next: { path: (typeof PATHS)[number]; lesson: (typeof PATHS)[number]["lessons"][number] } | null = null;
  for (const p of PATHS) {
    const l = p.lessons.find((x) => !d.doneSet.has(x.id));
    if (l) {
      next = { path: p, lesson: l };
      break;
    }
  }

  // البث الحي
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const idRef = useRef(0);
  useEffect(() => {
    const push = () => {
      const item = FEED_POOL[Math.floor(Math.random() * FEED_POOL.length)];
      const now = new Date();
      idRef.current += 1;
      setFeed((f) =>
        [
          {
            id: idRef.current,
            lv: item.lv,
            t: item.t,
            time: now.toLocaleTimeString("en-GB", { hour12: false }),
          },
          ...f,
        ].slice(0, 7),
      );
    };
    push();
    push();
    const iv = setInterval(push, 4500);
    return () => clearInterval(iv);
  }, []);

  // الترتيب في الصدارة
  const rank = useMemo(
    () => RIVALS.filter((r) => r.pts > state.user.xp).length + 1,
    [state.user.xp],
  );

  const solvedPts = CHALLENGES.filter((c) => d.solvedSet.has(c.id)).reduce((s, c) => s + c.pts, 0);
  const hour = new Date().getHours();
  const greet = hour < 12 ? "صباح الخير" : hour < 17 ? "نهار سعيد" : "مساء الخير";

  return (
    <div className="view-in space-y-4 md:space-y-5">
      {/* الترحيب */}
      <Panel className="p-4 md:p-5 relative overflow-hidden">
        <div
          className="absolute -top-20 -left-20 w-56 h-56 rounded-full blur-3xl opacity-[0.07] pointer-events-none"
          style={{ background: "#00ff9d" }}
        />
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <p className="text-[12px] text-slate-500 mb-0.5">{greet} يا</p>
            <h1 className="font-display text-xl md:text-2xl font-bold text-white leading-tight">
              {state.user.name}
            </h1>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="text-[11px] font-semibold text-neon bg-neon/10 border border-neon/30 rounded-full px-2.5 py-0.5">
                {levelTitle(state.user.xp)}
              </span>
              {state.user.secretName && (
                <span dir="ltr" className="text-[11px] font-mono text-ice bg-ice/10 border border-ice/30 rounded-full px-2.5 py-0.5">
                  {state.user.secretName}
                </span>
              )}
            </div>
          </div>
          <div className="text-left shrink-0">
            <div className="flex items-center gap-1.5 font-display text-2xl md:text-3xl font-bold text-gold">
              <Zap size={22} className="text-gold" />
              <CountUp to={state.user.xp} />
            </div>
            <p className="text-[10.5px] text-slate-500 mt-0.5">نقطة خبرة</p>
          </div>
        </div>
        <div className="mt-4">
          <div className="flex justify-between text-[11px] text-slate-400 mb-1.5">
            <span>المستوى {prog.lvl + 1} — {levelTitle(state.user.xp)}</span>
            <span>
              {prog.remaining > 0 ? `بقي ${prog.remaining.toLocaleString("en-US")} للمستوى التالي` : "أعلى مستوى"}
            </span>
          </div>
          <Bar pct={prog.pct} color="#00ff9d" />
        </div>
      </Panel>

      {/* الإحصائيات */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <StatCard icon={<Zap size={18} />} label="نقاط الخبرة" value={state.user.xp.toLocaleString("en-US")} color="#ffb454" />
        <StatCard icon={<BookOpen size={18} />} label="دروس مكتملة" value={`${lessonsDone} / ${LESSON_COUNT}`} color="#00ff9d" pct={(lessonsDone / LESSON_COUNT) * 100} />
        <StatCard icon={<Flag size={18} />} label="تحديات محلولة" value={`${challengesDone} / ${CHALLENGE_COUNT}`} color="#ff4d6b" pct={(challengesDone / CHALLENGE_COUNT) * 100} />
        <StatCard icon={<Terminal size={18} />} label="مهام الطرفية" value={`${tasksDone} / ${TERM_TASK_COUNT}`} color="#38e8ff" pct={(tasksDone / TERM_TASK_COUNT) * 100} />
      </div>

      {/* متابعة التعلم + التحديات */}
      <div className="grid lg:grid-cols-2 gap-4 md:gap-5">
        <Panel className="p-4 md:p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-bold text-white text-[15px] flex items-center gap-2">
              <Activity size={16} className="text-neon" />
              أكمل رحلتك
            </h2>
            <button
              onClick={() => app.goto("paths")}
              className="flex items-center gap-0.5 text-[11.5px] text-slate-400 hover:text-neon transition-colors"
            >
              كل المسارات
              <ChevronLeft size={14} />
            </button>
          </div>
          {next ? (
            <button
              onClick={() => app.openLesson(next.path.id, next.lesson.id)}
              className="w-full text-right rounded-xl border border-line bg-panel2/60 hover:border-neon/40 hover:bg-panel2 transition-all p-3.5 group"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border"
                  style={{
                    borderColor: `var(--color-${next.path.accent === "blood" ? "blood" : next.path.accent})44`,
                    background: `var(--color-${next.path.accent})10`,
                  }}
                >
                  <DataIcon name={next.path.icon} size={20} style={{ color: `var(--color-${next.path.accent})` }} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10.5px] text-slate-500">{next.path.title}</p>
                  <p className="text-[13.5px] font-semibold text-white truncate">{next.lesson.title}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {next.lesson.dur} • {next.lesson.level} • +{next.lesson.xp} نقطة
                  </p>
                </div>
                <ArrowRight size={18} className="text-slate-500 group-hover:text-neon group-hover:-translate-x-1 transition-all shrink-0" />
              </div>
            </button>
          ) : (
            <div className="rounded-xl border border-neon/30 bg-neon/5 p-4 text-center">
              <ShieldCheck size={28} className="text-neon mx-auto mb-2" />
              <p className="text-[13px] font-semibold text-white">أكملت جميع الدروس!</p>
              <p className="text-[11.5px] text-slate-400 mt-1">إنجاز استثنائي — حان وقت تحديات CTF الصعبة</p>
              <button
                onClick={() => app.goto("ctf")}
                className="mt-3 text-[12px] font-semibold text-neon border border-neon/40 rounded-lg px-4 py-2 hover:bg-neon/10 transition-colors"
              >
                إلى ساحة التحديات
              </button>
            </div>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              onClick={() => app.goto("ctf")}
              className="rounded-lg border border-line bg-panel2/40 hover:border-blood/40 p-3 text-right transition-all"
            >
              <div className="flex items-center gap-2 text-[12.5px] font-semibold text-white">
                <Flag size={14} className="text-blood" />
                ساحة CTF
              </div>
              <p className="text-[10.5px] text-slate-500 mt-1">
                {challengesDone} محلول • {solvedPts.toLocaleString("en-US")} نقطة
              </p>
            </button>
            <button
              onClick={() => app.goto("term")}
              className="rounded-lg border border-line bg-panel2/40 hover:border-ice/40 p-3 text-right transition-all"
            >
              <div className="flex items-center gap-2 text-[12.5px] font-semibold text-white">
                <Terminal size={14} className="text-ice" />
                مختبر الطرفية
              </div>
              <p className="text-[10.5px] text-slate-500 mt-1">{tasksDone} من {TERM_TASK_COUNT} مهام مكتملة</p>
            </button>
          </div>
        </Panel>

        {/* البث الحي */}
        <Panel className="p-4 md:p-5 flex flex-col">
          <h2 className="font-display font-bold text-white text-[15px] flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-blood animate-pulse-dot" style={{ boxShadow: "0 0 8px #ff4d6b" }} />
            البث الحي — SOC
          </h2>
          <div className="flex-1 space-y-1.5 max-h-64 overflow-y-auto pl-1">
            {feed.map((f) => (
              <div key={f.id} className="line-in flex items-start gap-2 text-[11.5px] leading-relaxed rounded-lg px-2 py-1.5 hover:bg-white/[0.03]">
                <span
                  dir="ltr"
                  className="font-mono text-[9px] px-1.5 py-0.5 rounded shrink-0 mt-0.5 font-semibold"
                  style={{ color: FEED_COLORS[f.lv], background: `${FEED_COLORS[f.lv]}18` }}
                >
                  {f.lv}
                </span>
                <span className="text-slate-300 flex-1">{f.t}</span>
                <span dir="ltr" className="font-mono text-[9.5px] text-slate-600 shrink-0 mt-0.5">
                  {f.time}
                </span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* لوحة الصدارة المصغرة */}
      <Panel className="p-4 md:p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-bold text-white text-[15px] flex items-center gap-2">
            <Trophy size={16} className="text-gold" />
            لوحة الصدارة
          </h2>
          <button
            onClick={() => app.goto("board")}
            className="flex items-center gap-0.5 text-[11.5px] text-slate-400 hover:text-gold transition-colors"
          >
            القائمة الكاملة
            <ChevronLeft size={14} />
          </button>
        </div>
        <div className="space-y-1.5">
          {RIVALS.slice(0, 3).map((r, i) => (
            <div key={r.name} className="flex items-center gap-3 rounded-lg border border-line bg-panel2/40 px-3 py-2">
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center text-[12px] font-bold shrink-0"
                style={{
                  color: ["#ffb454", "#cbd5e1", "#cd7f32"][i],
                  background: `${["#ffb454", "#cbd5e1", "#cd7f32"][i]}18`,
                }}
              >
                {i + 1}
              </span>
              <UserAvatar name={r.name} size={28} />
              <span className="text-[13px] text-white font-medium flex-1 truncate">{r.name}</span>
              <span dir="ltr" className="font-mono text-[12px] text-gold">
                {r.pts.toLocaleString("en-US")}
              </span>
            </div>
          ))}
          <div className="flex items-center gap-3 rounded-lg border border-neon/40 bg-neon/[0.06] px-3 py-2">
            <span className="w-6 h-6 rounded-full flex items-center justify-center text-[12px] font-bold text-neon bg-neon/15 shrink-0">
              {rank}
            </span>
            <UserAvatar name={state.user.name} avatar={state.user.avatar} size={28} />
            <span className="text-[13px] text-white font-medium flex-1 truncate">
              {state.user.name}
              <span className="text-[10px] text-neon mr-1.5">أنت</span>
            </span>
            <span dir="ltr" className="font-mono text-[12px] text-gold">
              {state.user.xp.toLocaleString("en-US")}
            </span>
          </div>
        </div>
      </Panel>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
  pct,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  pct?: number;
}) {
  return (
    <Panel className="p-3.5 md:p-4 relative overflow-hidden group hover:border-slate-600 transition-colors">
      <div
        className="absolute top-0 right-0 w-16 h-16 rounded-full blur-2xl opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none"
        style={{ background: color }}
      />
      <div className="flex items-center gap-2 mb-2">
        <span
          className="w-8 h-8 rounded-lg flex items-center justify-center border"
          style={{ color, borderColor: `${color}33`, background: `${color}10` }}
        >
          {icon}
        </span>
        <span className="text-[11px] text-slate-500">{label}</span>
      </div>
      <p className="font-display text-xl font-bold text-white">{value}</p>
      {pct !== undefined && (
        <div className="mt-2">
          <Bar pct={pct} color={color} h={4} />
        </div>
      )}
    </Panel>
  );
}
