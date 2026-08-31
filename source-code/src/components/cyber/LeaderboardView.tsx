"use client";

import { useMemo } from "react";
import { Trophy, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { RIVALS } from "@/lib/data/terminal";
import { useApp } from "./context";
import { Panel, UserAvatar } from "./ui";

export default function LeaderboardView() {
  const app = useApp();

  const rows = useMemo(() => {
    const all = [
      ...RIVALS.map((r) => ({ ...r, me: false })),
      { name: app.state.user.name, pts: app.state.user.xp, trend: 0, me: true },
    ];
    return all.sort((a, b) => b.pts - a.pts);
  }, [app.state.user]);

  const myRank = rows.findIndex((r) => r.me) + 1;

  return (
    <div className="view-in max-w-3xl mx-auto">
      <div className="mb-4 md:mb-5">
        <h1 className="font-display text-xl md:text-2xl font-bold text-white flex items-center gap-2">
          <Trophy size={22} className="text-gold" />
          لوحة الصدارة
        </h1>
        <p className="text-[12.5px] text-slate-500 mt-1">
          ترتيب متدربي الأكاديمية بنقاط الخبرة — أنت الآن في المركز{" "}
          <span className="text-neon font-bold">{myRank}</span>
        </p>
      </div>

      <div className="space-y-2">
        {rows.map((r, i) => {
          const rank = i + 1;
          const medal = rank === 1 ? "#ffb454" : rank === 2 ? "#cbd5e1" : rank === 3 ? "#cd7f32" : null;
          return (
            <Panel
              key={r.name + i}
              className={`p-3 flex items-center gap-3 ${r.me ? "border-neon/50 !bg-neon/[0.06]" : "hover:border-slate-600"} transition-colors`}
            >
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center font-display font-bold text-[13px] shrink-0"
                style={
                  medal
                    ? { color: medal, background: `${medal}18`, boxShadow: `inset 0 0 0 1px ${medal}44` }
                    : { color: "#64748b", background: "#0d151f" }
                }
              >
                {rank}
              </span>
              {r.me ? (
                <UserAvatar name={r.name} avatar={app.state.user.avatar} size={36} />
              ) : (
                <UserAvatar name={r.name} size={36} />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-[13.5px] font-semibold text-white truncate">
                  {r.name}
                  {r.me && (
                    <span className="text-[10px] text-neon bg-neon/10 border border-neon/30 rounded-full px-2 py-0.5 mr-2">
                      أنت
                    </span>
                  )}
                </p>
              </div>
              {r.me ? (
                app.state.user.secretName && (
                  <span dir="ltr" className="font-mono text-[10.5px] text-ice hidden sm:block">
                    {app.state.user.secretName}
                  </span>
                )
              ) : (
                r.trend > 0 ? (
                  <TrendingUp size={15} className="text-neon shrink-0" />
                ) : r.trend < 0 ? (
                  <TrendingDown size={15} className="text-blood shrink-0" />
                ) : (
                  <Minus size={15} className="text-slate-600 shrink-0" />
                )
              )}
              <span dir="ltr" className="font-mono text-[13.5px] font-bold text-gold shrink-0 w-16 text-left">
                {r.pts.toLocaleString("en-US")}
              </span>
            </Panel>
          );
        })}
      </div>

      <p className="text-[11px] text-slate-600 text-center mt-4 leading-relaxed">
        تُحدَّث نقاط المنافسين تلقائياً في بيئة التدريب — اجمع نقاط الخبرة من الدروس والتحديات ومهام الطرفية لتتقدمهم
      </p>
    </div>
  );
}
