"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  Clock,
  Lightbulb,
  Award,
  CheckCircle2,
  XCircle,
  Zap,
  ListChecks,
  BookOpen,
} from "lucide-react";
import { findPath, findLesson } from "@/lib/data";
import { lessonAction } from "@/lib/local-store";
import { useApp } from "./context";
import { Panel, LevelBadge, CodeBlock, XpPill } from "./ui";

export default function LessonView() {
  const app = useApp();
  const found = useMemo(
    () => (app.lessonId ? findLesson(app.lessonId) : null),
    [app.lessonId],
  );

  const [picked, setPicked] = useState<number | null>(null);
  const [completing, setCompleting] = useState(false);
  const [justDone, setJustDone] = useState(false);

  useEffect(() => {
    setPicked(null);
    setJustDone(false);
  }, [app.lessonId]);

  // تسجيل "زيارة" الدرس (تقدم) — محفوظ محلياً بلا خادم
  useEffect(() => {
    if (!found) return;
    const isDone = app.state.lessons.some(
      (l) => l.lessonId === found.lesson.id && l.status === "done",
    );
    const visited = app.state.lessons.some((l) => l.lessonId === found.lesson.id);
    if (!isDone && !visited) {
      const j = lessonAction(found.lesson.id, "view");
      if (j.ok) app.refresh();
    }
  }, [found?.lesson.id, app.state.lessons]);

  if (!found) {
    return (
      <div className="p-8 text-center text-slate-500">
        لم يُعثر على الدرس —{" "}
        <button onClick={() => app.goto("paths")} className="text-neon underline">
          عودة للمسارات
        </button>
      </div>
    );
  }

  const { lesson, path } = found;
  const isDone = app.state.lessons.some(
    (l) => l.lessonId === lesson.id && l.status === "done",
  );
  const quiz = lesson.quiz;
  const answered = picked !== null;
  const correct = answered && picked === quiz.answer;

  const finish = async () => {
    setCompleting(true);
    try {
      await app.completeLesson(lesson.id);
      setJustDone(true);
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div className="view-in max-w-3xl mx-auto">
      <button
        onClick={() => app.openPath(path.id)}
        className="flex items-center gap-1 text-[12px] text-slate-400 hover:text-white transition-colors mb-4"
      >
        <ChevronLeft size={16} />
        {path.title}
      </button>

      {/* رأس الدرس */}
      <Panel className="p-4 md:p-6 mb-4 relative overflow-hidden">
        <div
          className="absolute -top-16 -left-16 w-44 h-44 rounded-full blur-3xl opacity-[0.06] pointer-events-none"
          style={{ background: `var(--color-${path.accent})` }}
        />
        <div className="flex items-center gap-2 flex-wrap mb-2.5">
          <LevelBadge level={lesson.level} />
          <span className="flex items-center gap-1 text-[11px] text-slate-500">
            <Clock size={12} />
            {lesson.dur}
          </span>
          <XpPill xp={lesson.xp} />
          {(isDone || justDone) && (
            <span className="text-[10.5px] font-semibold text-neon bg-neon/10 border border-neon/30 rounded-full px-2.5 py-0.5 flex items-center gap-1">
              <CheckCircle2 size={11} />
              مكتمل
            </span>
          )}
        </div>
        <h1 className="font-display text-lg md:text-2xl font-bold text-white leading-snug">
          {lesson.title}
        </h1>
        <p className="text-[13px] text-slate-400 mt-2.5 leading-relaxed">{lesson.intro}</p>
      </Panel>

      {/* المحتوى */}
      {lesson.sections.map((sec, i) => (
        <Panel key={i} className="p-4 md:p-6 mb-3.5">
          <h3 className="font-display font-bold text-[15px] md:text-base text-white flex items-center gap-2 mb-3">
            <span
              className="w-6 h-6 rounded-md flex items-center justify-center text-[11px] font-mono shrink-0 border"
              style={{
                color: `var(--color-${path.accent})`,
                borderColor: `var(--color-${path.accent})33`,
                background: `var(--color-${path.accent})10`,
              }}
            >
              {i + 1}
            </span>
            {sec.title}
          </h3>
          <div className="space-y-2.5">
            {sec.body.map((p, j) => (
              <p key={j} className="text-[13px] md:text-[13.5px] text-slate-300 leading-[1.9]">
                {p}
              </p>
            ))}
          </div>
          {sec.list && (
            <ul className="mt-3 space-y-2">
              {sec.list.map((li, j) => (
                <li key={j} className="flex items-start gap-2.5 text-[12.5px] text-slate-300 leading-relaxed">
                  <span
                    className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                    style={{ background: `var(--color-${path.accent})` }}
                  />
                  <span className="flex-1" dir="auto">{li}</span>
                </li>
              ))}
            </ul>
          )}
          {sec.code && <CodeBlock code={sec.code} />}
        </Panel>
      ))}

      {/* النقاط الجوهرية */}
      <Panel className="p-4 md:p-5 mb-3.5 border-gold/25 bg-gold/[0.03]">
        <h3 className="font-display font-bold text-[14.5px] text-gold flex items-center gap-2 mb-3">
          <Lightbulb size={17} />
          النقاط الجوهرية
        </h3>
        <ul className="space-y-2">
          {lesson.keyPoints.map((kp, i) => (
            <li key={i} className="flex items-start gap-2.5 text-[12.5px] text-slate-300 leading-relaxed">
              <ListChecks size={14} className="text-gold mt-1 shrink-0" />
              <span className="flex-1" dir="auto">{kp}</span>
            </li>
          ))}
        </ul>
      </Panel>

      {/* الاختبار القصير */}
      <Panel className="p-4 md:p-6 mb-4">
        <h3 className="font-display font-bold text-[15px] text-white flex items-center gap-2 mb-1">
          <Award size={17} className="text-neon" />
          اختبار الإتمام
        </h3>
        <p className="text-[11.5px] text-slate-500 mb-4">
          {isDone || justDone
            ? "أجبت صحيحاً وحصلت على نقاطك — يمكنك اختبار ذاكرتك مجدداً"
            : `أجب إجابة صحيحة لتكمل الدرس وتحصل على ${lesson.xp} نقطة خبرة`}
        </p>

        <p className="text-[13.5px] font-semibold text-white leading-relaxed mb-3.5">{quiz.question}</p>

        <div className="space-y-2">
          {quiz.options.map((opt, i) => {
            const isPicked = picked === i;
            const showState = answered && (isPicked || i === quiz.answer);
            const stateCls = !showState
              ? "border-line bg-panel2/50 hover:border-slate-500 text-slate-300"
              : i === quiz.answer
                ? "border-neon/50 bg-neon/[0.07] text-white"
                : "border-blood/50 bg-blood/[0.07] text-slate-300";
            return (
              <button
                key={i}
                disabled={answered}
                onClick={() => setPicked(i)}
                className={`w-full text-right rounded-xl border p-3 transition-all text-[13px] leading-relaxed flex items-center justify-between gap-3 ${stateCls} ${
                  answered ? "cursor-default" : "cursor-pointer active:scale-[0.99]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="font-mono text-[11px] text-slate-500 shrink-0">
                    {String.fromCharCode(65 + i)}
                  </span>
                  {opt}
                </span>
                {showState &&
                  (i === quiz.answer ? (
                    <CheckCircle2 size={17} className="text-neon shrink-0" />
                  ) : (
                    <XCircle size={17} className="text-blood shrink-0" />
                  ))}
              </button>
            );
          })}
        </div>

        {answered && (
          <div className={`mt-4 rounded-xl border p-3.5 view-in ${correct ? "border-neon/40 bg-neon/[0.05]" : "border-blood/40 bg-blood/[0.05]"}`}>
            <p className="text-[12.5px] text-slate-200 leading-relaxed">
              <span className={`font-bold ${correct ? "text-neon" : "text-blood"}`}>
                {correct ? "إجابة صحيحة! " : "ليست الإجابة الصحيحة — "}
              </span>
              {correct ? quiz.explain : "جرّب مرة أخرى، وراجع قسم الدرس ذي الصلة."}
            </p>
            {correct && !(isDone || justDone) && (
              <button
                onClick={finish}
                disabled={completing}
                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-neon text-[#04110a] text-[12.5px] font-bold px-4 py-2.5 hover:bg-[#5cffb4] active:scale-[0.98] transition-all disabled:opacity-60"
              >
                <Zap size={14} />
                {completing ? "جارٍ الحفظ..." : `إكمال الدرس (+${lesson.xp} نقطة)`}
              </button>
            )}
            {correct && (isDone || justDone) && (
              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={() => app.openPath(path.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line text-[12px] font-semibold px-4 py-2 hover:border-slate-500 transition-colors"
                >
                  <BookOpen size={13} />
                  عودة للمسار
                </button>
              </div>
            )}
          </div>
        )}
      </Panel>
    </div>
  );
}
