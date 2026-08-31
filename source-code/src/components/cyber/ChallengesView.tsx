"use client";

import { useMemo, useState } from "react";
import {
  Flag,
  Trophy,
  CheckCircle2,
  Lightbulb,
  Send,
  Zap,
  Users,
  ChevronLeft,
} from "lucide-react";
import {
  CHALLENGES,
  CAT_META,
  DIFF_COLOR,
  TOTAL_CTF_PTS,
  type Challenge,
} from "@/lib/data/challenges";
import { useApp, derive } from "./context";
import { Panel, Modal, CodeBlock, DataIcon, Bar } from "./ui";

export default function ChallengesView() {
  const app = useApp();
  const d = useMemo(() => derive(app.state), [app.state]);
  const [filter, setFilter] = useState<string>("الكل");
  const [openId, setOpenId] = useState<string | null>(null);

  const cats = ["الكل", ...Object.keys(CAT_META)];
  const shown = CHALLENGES.filter((c) => filter === "الكل" || c.cat === filter);
  const solvedCount = d.solvedSet.size;
  const earnedPts = app.state.challenges.reduce((s, c) => s + c.points, 0);
  const open = openId ? CHALLENGES.find((c) => c.id === openId) : null;

  return (
    <div className="view-in">
      <div className="mb-4 md:mb-5">
        <h1 className="font-display text-xl md:text-2xl font-bold text-white flex items-center gap-2">
          <Flag size={22} className="text-blood" />
          ساحة التحديات
        </h1>
        <p className="text-[12.5px] text-slate-500 mt-1">
          ثلاثة عشر تحدياً متدرجة الصعوبة — فكّ الشيفرات، افحص العناصر، واستخدم مختبر الطرفية
        </p>
      </div>

      {/* ملخص */}
      <Panel className="p-4 mb-4 flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-3 flex-1 min-w-[220px]">
          <Trophy size={22} className="text-gold shrink-0" />
          <div className="flex-1">
            <div className="flex justify-between text-[11.5px] mb-1.5">
              <span className="text-slate-400">
                حُلّ <span className="text-white font-bold">{solvedCount}</span> من {CHALLENGES.length}
              </span>
              <span dir="ltr" className="font-mono text-gold">
                {earnedPts.toLocaleString("en-US")} / {TOTAL_CTF_PTS.toLocaleString("en-US")}
              </span>
            </div>
            <Bar pct={(solvedCount / CHALLENGES.length) * 100} color="#ffb454" />
          </div>
        </div>
      </Panel>

      {/* الفلاتر */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 -mx-4 px-4 md:mx-0 md:px-0">
        {cats.map((c) => {
          const active = filter === c;
          const meta = c === "الكل" ? null : CAT_META[c as keyof typeof CAT_META];
          return (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition-all ${
                active
                  ? "border-neon/50 bg-neon/10 text-neon"
                  : "border-line bg-panel text-slate-400 hover:border-slate-600 hover:text-white"
              }`}
            >
              {c}
              <span className="text-[10px] mr-1 opacity-70">
                {c === "الكل" ? CHALLENGES.length : CHALLENGES.filter((x) => x.cat === c).length}
              </span>
            </button>
          );
        })}
      </div>

      {/* البطاقات */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {shown.map((c) => {
          const meta = CAT_META[c.cat];
          const solved = d.solvedSet.has(c.id);
          return (
            <button
              key={c.id}
              onClick={() => setOpenId(c.id)}
              className={`text-right rounded-xl border p-4 transition-all group relative overflow-hidden
                ${solved ? "border-neon/30 bg-neon/[0.04]" : "border-line bg-panel/80 hover:border-slate-600 hover:bg-panel"}`}
            >
              {solved && (
                <span className="absolute top-3 left-3 text-neon">
                  <CheckCircle2 size={17} />
                </span>
              )}
              <div className="flex items-center gap-3 mb-2.5">
                <span
                  className="w-9 h-9 rounded-lg flex items-center justify-center border shrink-0"
                  style={{ color: meta.color, borderColor: `${meta.color}33`, background: `${meta.color}10` }}
                >
                  <DataIcon name={meta.icon} size={18} />
                </span>
                <div className="min-w-0">
                  <p className="text-[10.5px] text-slate-500">{c.cat}</p>
                  <h3 className="font-display font-bold text-[14px] text-white leading-tight truncate">
                    {c.title}
                  </h3>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full border"
                  style={{
                    color: DIFF_COLOR[c.diff],
                    borderColor: `${DIFF_COLOR[c.diff]}44`,
                    background: `${DIFF_COLOR[c.diff]}12`,
                  }}
                >
                  {c.diff}
                </span>
                <span dir="ltr" className="font-mono text-[11.5px] text-gold font-semibold flex items-center gap-0.5">
                  <Zap size={10} />
                  {c.pts}
                </span>
                <span className="text-[10.5px] text-slate-600 flex items-center gap-1 mr-auto">
                  <Users size={11} />
                  {c.solves}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {open && <ChallengeDialog challenge={open} onClose={() => setOpenId(null)} />}
    </div>
  );
}

function ChallengeDialog({ challenge, onClose }: { challenge: Challenge; onClose: () => void }) {
  const app = useApp();
  const d = useMemo(() => derive(app.state), [app.state]);
  const meta = CAT_META[challenge.cat];
  const solved = d.solvedSet.has(challenge.id);

  const [flag, setFlag] = useState("");
  const [state, setState] = useState<"idle" | "wrong" | "right">("idle");
  const [showHint, setShowHint] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!flag.trim() || submitting) return;
    setSubmitting(true);
    try {
      const ok = await app.submitFlag(challenge.id, flag);
      setState(ok ? "right" : "wrong");
      if (ok) setFlag("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open onClose={onClose}>
      <div className="p-5 md:p-6">
        <div className="flex items-center gap-3 mb-4 pr-8">
          <span
            className="w-11 h-11 rounded-xl flex items-center justify-center border shrink-0"
            style={{ color: meta.color, borderColor: `${meta.color}33`, background: `${meta.color}10` }}
          >
            <DataIcon name={meta.icon} size={22} />
          </span>
          <div>
            <p className="text-[10.5px] text-slate-500">
              {challenge.cat} • {challenge.diff}
            </p>
            <h2 className="font-display font-bold text-[16px] text-white leading-tight">
              {challenge.title}
            </h2>
          </div>
          <span dir="ltr" className="font-mono text-[13px] font-bold text-gold mr-auto shrink-0 flex items-center gap-1">
            <Zap size={12} />
            {challenge.pts}
          </span>
        </div>

        <p className="text-[13px] text-slate-300 leading-[1.9] mb-4" dir="auto">
          {challenge.desc}
        </p>

        {challenge.payload && <CodeBlock code={challenge.payload} title="payload" />}

        {solved ? (
          <div className="rounded-xl border border-neon/40 bg-neon/[0.06] p-4 mb-2">
            <div className="flex items-center gap-2 text-neon font-bold text-[13.5px] mb-1.5">
              <Trophy size={16} />
              تحدٍّ محلول — أحسنت!
            </div>
            <code dir="ltr" className="font-mono text-[12.5px] text-neon break-all">
              {challenge.flag}
            </code>
          </div>
        ) : (
          <>
            {/* التلميح */}
            {!showHint ? (
              <button
                onClick={() => setShowHint(true)}
                className="flex items-center gap-1.5 text-[12px] text-slate-400 hover:text-gold transition-colors mb-4"
              >
                <Lightbulb size={14} />
                أظهر التلميح
                <ChevronLeft size={13} className="rotate-[-90deg]" />
              </button>
            ) : (
              <div className="rounded-lg border border-gold/30 bg-gold/[0.05] p-3.5 mb-4 view-in">
                <p className="text-[12.5px] text-slate-300 leading-relaxed flex items-start gap-2">
                  <Lightbulb size={15} className="text-gold shrink-0 mt-0.5" />
                  {challenge.hint}
                </p>
              </div>
            )}

            {/* إدخال العلم */}
            <div className={state === "wrong" ? "animate-shake" : ""}>
              <label className="text-[11.5px] text-slate-500 mb-1.5 block">أدخل العلم:</label>
              <div className="flex gap-2" dir="ltr">
                <input
                  dir="ltr"
                  value={flag}
                  onChange={(e) => {
                    setFlag(e.target.value);
                    setState("idle");
                  }}
                  onKeyDown={(e) => e.key === "Enter" && submit()}
                  placeholder="flag{...}"
                  spellCheck={false}
                  autoComplete="off"
                  className={`flex-1 rounded-lg border bg-panel2/70 px-3.5 py-2.5 font-mono text-[13px] text-white placeholder:text-slate-600 outline-none transition-colors
                    ${state === "wrong" ? "border-blood/60" : state === "right" ? "border-neon/60" : "border-line focus:border-neon/50"}`}
                />
                <button
                  onClick={submit}
                  disabled={submitting || !flag.trim()}
                  className="rounded-lg bg-neon text-[#04110a] px-4 font-bold text-[12.5px] hover:bg-[#5cffb4] active:scale-[0.97] transition-all disabled:opacity-50 flex items-center gap-1.5 shrink-0"
                >
                  <Send size={14} />
                  تقديم
                </button>
              </div>
            </div>

            {state === "wrong" && (
              <p className="text-[12px] text-blood mt-2.5 view-in flex items-center gap-1.5">
                <span>✗</span>
                علم غير صحيح — تحقق من الصيغة <code dir="ltr" className="font-mono">{"flag{...}"}</code> وحاول مجدداً
              </p>
            )}
            {state === "right" && (
              <div className="mt-3 rounded-lg border border-neon/40 bg-neon/[0.06] p-3.5 view-in flex items-center gap-2.5">
                <Trophy size={18} className="text-neon shrink-0" />
                <div>
                  <p className="text-[13px] font-bold text-neon">أصبت الهدف!</p>
                  <p className="text-[11.5px] text-slate-400">
                    حصلت على {challenge.pts} نقطة خبرة
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
