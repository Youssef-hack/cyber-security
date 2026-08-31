"use client";

import { useMemo } from "react";
import {
  ChevronLeft,
  CheckCircle2,
  Play,
  CircleDot,
  Clock,
  GraduationCap,
} from "lucide-react";
import { PATHS, type Path } from "@/lib/data";
import { useApp, derive } from "./context";
import { Panel, Bar, DataIcon, LevelBadge, XpPill } from "./ui";

export default function PathsView() {
  const app = useApp();

  if (app.pathId) {
    const path = PATHS.find((p) => p.id === app.pathId);
    if (path) return <PathDetail path={path} />;
  }
  return <PathsGrid />;
}

function PathsGrid() {
  const app = useApp();
  const d = useMemo(() => derive(app.state), [app.state]);

  return (
    <div className="view-in">
      <div className="mb-4 md:mb-5">
        <h1 className="font-display text-xl md:text-2xl font-bold text-white flex items-center gap-2">
          <GraduationCap size={22} className="text-neon" />
          المسارات التعليمية
        </h1>
        <p className="text-[12.5px] text-slate-500 mt-1">
          خمسة مسارات متكاملة بثلاثين درساً تطبيقياً — كل درس ينتهي باختبار قصير يمنحك نقاط الخبرة
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {PATHS.map((p) => {
          const done = p.lessons.filter((l) => d.doneSet.has(l.id)).length;
          const pct = Math.round((done / p.lessons.length) * 100);
          const mins = p.lessons.reduce((s, l) => s + l.min, 0);
          return (
            <button
              key={p.id}
              onClick={() => app.openPath(p.id)}
              className="text-right rounded-xl border border-line bg-panel/80 backdrop-blur-sm hover:border-slate-600 hover:bg-panel transition-all p-4 md:p-5 group relative overflow-hidden"
            >
              <div
                className="absolute -top-14 -left-14 w-40 h-40 rounded-full blur-3xl opacity-[0.06] group-hover:opacity-[0.12] transition-opacity pointer-events-none"
                style={{ background: `var(--color-${p.accent})` }}
              />
              <div className="flex items-start gap-3.5">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border"
                  style={{
                    borderColor: `var(--color-${p.accent})44`,
                    background: `var(--color-${p.accent})10`,
                  }}
                >
                  <DataIcon name={p.icon} size={24} style={{ color: `var(--color-${p.accent})` }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      dir="ltr"
                      className="font-mono text-[10px] px-1.5 py-0.5 rounded border"
                      style={{
                        color: `var(--color-${p.accent})`,
                        borderColor: `var(--color-${p.accent})33`,
                      }}
                    >
                      {p.code}
                    </span>
                    {pct === 100 && (
                      <span className="text-[10px] text-neon bg-neon/10 border border-neon/30 rounded-full px-2 py-0.5 font-semibold">
                        مكتمل
                      </span>
                    )}
                  </div>
                  <h2 className="font-display font-bold text-white text-[15.5px] mt-1.5 leading-snug">
                    {p.title}
                  </h2>
                  <p className="text-[12px] text-slate-500 mt-1 leading-relaxed line-clamp-2">{p.desc}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3 text-[11px] text-slate-500">
                <span className="flex items-center gap-1">
                  <Clock size={12} />
                  {Math.floor(mins / 60)} س {(mins % 60).toString().padStart(2, "0")} د
                </span>
                <span>•</span>
                <span>{p.lessons.length} دروساً</span>
                <span>•</span>
                <span>{done} مكتمل</span>
              </div>
              <div className="mt-2.5">
                <Bar pct={pct} color={`var(--color-${p.accent})`} h={5} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PathDetail({ path }: { path: Path }) {
  const app = useApp();
  const d = useMemo(() => derive(app.state), [app.state]);
  const done = path.lessons.filter((l) => d.doneSet.has(l.id)).length;
  const pct = Math.round((done / path.lessons.length) * 100);

  return (
    <div className="view-in">
      <button
        onClick={() => app.openPath(null)}
        className="flex items-center gap-1 text-[12px] text-slate-400 hover:text-white transition-colors mb-4"
      >
        <ChevronLeft size={16} />
        كل المسارات
      </button>

      <Panel className="p-4 md:p-5 mb-4 relative overflow-hidden">
        <div
          className="absolute -top-14 -left-14 w-40 h-40 rounded-full blur-3xl opacity-[0.07] pointer-events-none"
          style={{ background: `var(--color-${path.accent})` }}
        />
        <div className="flex items-start gap-3.5">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border"
            style={{ borderColor: `var(--color-${path.accent})44`, background: `var(--color-${path.accent})10` }}
          >
            <DataIcon name={path.icon} size={24} style={{ color: `var(--color-${path.accent})` }} />
          </div>
          <div className="flex-1">
            <span dir="ltr" className="font-mono text-[10px] text-slate-500">
              {path.code}
            </span>
            <h1 className="font-display text-lg md:text-xl font-bold text-white leading-snug">
              {path.title}
            </h1>
            <p className="text-[12px] text-slate-500 mt-1 leading-relaxed">{path.desc}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <div className="flex-1">
            <Bar pct={pct} color={`var(--color-${path.accent})`} h={6} />
          </div>
          <span className="text-[12px] font-semibold text-slate-300 shrink-0">
            {done}/{path.lessons.length}
          </span>
        </div>
      </Panel>

      <div className="space-y-2.5">
        {path.lessons.map((l, i) => {
          const isDone = d.doneSet.has(l.id);
          const isProg = d.progressSet.has(l.id);
          return (
            <button
              key={l.id}
              onClick={() => app.openLesson(path.id, l.id)}
              className={`w-full text-right rounded-xl border p-3.5 md:p-4 transition-all group
                ${isDone ? "border-neon/25 bg-neon/[0.04]" : "border-line bg-panel/80 hover:border-slate-600"}`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-[12px] font-bold font-mono
                  ${isDone ? "text-neon bg-neon/15" : "text-slate-500 bg-panel2"}`}
                >
                  {isDone ? <CheckCircle2 size={17} /> : i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[13.5px] font-semibold text-white leading-snug">{l.title}</p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <LevelBadge level={l.level} />
                    <span className="text-[10.5px] text-slate-500">{l.dur}</span>
                    <XpPill xp={l.xp} />
                    {isProg && !isDone && (
                      <span className="text-[10px] text-ice bg-ice/10 border border-ice/30 rounded-full px-2 py-0.5">
                        قيد التقدم
                      </span>
                    )}
                  </div>
                </div>
                <span className="shrink-0">
                  {isDone ? (
                    <span className="text-[10.5px] text-neon font-semibold">مكتمل</span>
                  ) : isProg ? (
                    <Play size={16} className="text-ice" />
                  ) : (
                    <CircleDot size={16} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
                  )}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
