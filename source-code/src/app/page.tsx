"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Shield,
  LayoutDashboard,
  GraduationCap,
  Flag,
  Terminal,
  Trophy,
  User,
  Zap,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { levelOf, levelTitle, LEVEL_TITLES } from "@/lib/data";
import {
  loadState as loadLocalState,
  lessonAction,
  submitFlag as submitFlagLocal,
  completeTask as completeTaskLocal,
  saveProfile as saveProfileLocal,
} from "@/lib/local-store";
import { AppCtx, type AppApi, type ClientState, type ToastItem, type ToastKind, type View } from "@/components/cyber/context";
import { ToastStack, UserAvatar } from "@/components/cyber/ui";
import Dashboard from "@/components/cyber/Dashboard";
import PathsView from "@/components/cyber/PathsView";
import LessonView from "@/components/cyber/LessonView";
import ChallengesView from "@/components/cyber/ChallengesView";
import TerminalView from "@/components/cyber/TerminalView";
import LeaderboardView from "@/components/cyber/LeaderboardView";
import ProfileView from "@/components/cyber/ProfileView";

const NAV: { id: View; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }[] = [
  { id: "dash", label: "الرئيسية", icon: LayoutDashboard },
  { id: "paths", label: "المسارات", icon: GraduationCap },
  { id: "ctf", label: "التحديات", icon: Flag },
  { id: "term", label: "الطرفية", icon: Terminal },
  { id: "board", label: "الصدارة", icon: Trophy },
  { id: "profile", label: "حسابي", icon: User },
];

const MOBILE_NAV = NAV.filter((n) => n.id !== "board");

export default function Page() {
  const [state, setState] = useState<ClientState | null>(null);
  const [booting, setBooting] = useState(true);
  const [bootErr, setBootErr] = useState("");
  const [view, setView] = useState<View>("dash");
  const [pathId, setPathId] = useState<string | null>(null);
  const [lessonId, setLessonId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastId = useRef(0);

  const toast = useCallback((msg: string, kind: ToastKind = "info") => {
    toastId.current += 1;
    const id = toastId.current;
    setToasts((t) => [...t, { id, msg, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3400);
  }, []);

  // تحديث الحالة + إشعار الترقية عند ارتفاع المستوى
  const applyState = useCallback(
    (next: ClientState) => {
      setState((prev) => {
        if (prev && levelOf(next.user.xp) > levelOf(prev.user.xp)) {
          setTimeout(() => {
            toast(`ترقية! وصلت إلى مستوى ${levelTitle(next.user.xp)} (${LEVEL_TITLES[levelOf(next.user.xp)]})`, "ok");
          }, 150);
        }
        return next;
      });
    },
    [toast],
  );

  // الإقلاع: قراءة الحالة من التخزين المحلي (يعمل بلا خادم على أي استضافة ثابتة)
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        applyState(loadLocalState() as unknown as ClientState);
        setBootErr("");
      } catch {
        setBootErr("تعذر قراءة بيانات الحفظ المحلية");
      }
      setBooting(false);
    }, 650);
    return () => clearTimeout(t);
  }, [applyState]);

  // ===== واجهة الإجراءات =====
  const api: AppApi = useMemo(() => {
    return {
      state: state as ClientState,
      view,
      pathId,
      lessonId,
      busy: false,
      goto: (v) => {
        setView(v);
        if (v !== "paths") setPathId(null);
        if (v !== "lesson") setLessonId(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
      },
      openPath: (pid) => {
        setPathId(pid);
        setView("paths");
        setLessonId(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
      },
      openLesson: (pid, lid) => {
        setPathId(pid);
        setLessonId(lid);
        setView("lesson");
        window.scrollTo({ top: 0, behavior: "smooth" });
      },
      toast,
      completeLesson: async (lid) => {
        const j = lessonAction(lid, "complete");
        if (j.ok && j.state) {
          applyState(j.state as unknown as ClientState);
          if (j.earnedXp > 0) toast(`أُكمل الدرس! +${j.earnedXp} نقطة خبرة`, "ok");
          else if (j.alreadyDone) toast("أكملت هذا الدرس سابقاً", "info");
        } else {
          toast("تعذر حفظ التقدم — حاول مجدداً", "err");
        }
      },
      submitFlag: async (cid, flag) => {
        const j = submitFlagLocal(cid, flag);
        if (j.ok) {
          if (j.correct && j.state) {
            applyState(j.state as unknown as ClientState);
            if (!j.alreadySolved) toast(`تحدي محلول! +${j.earnedXp} نقطة`, "ok");
          }
          return !!j.correct;
        }
        toast("تحدٍّ غير معروف", "err");
        return false;
      },
      completeTask: async (taskId) => {
        const j = completeTaskLocal(taskId);
        if (j.ok && j.state) {
          applyState(j.state as unknown as ClientState);
          if (!j.alreadyDone && j.earnedXp > 0)
            toast(`مهمة مكتملة! +${j.earnedXp} نقطة خبرة`, "ok");
        }
      },
      saveProfile: async (data) => {
        const j = saveProfileLocal(data);
        if (j.ok && j.state) {
          applyState(j.state as unknown as ClientState);
          return true;
        }
        toast(j.error || "تعذر حفظ البيانات", "err");
        return false;
      },
      refresh: async () => {
        applyState(loadLocalState() as unknown as ClientState);
      },
    };
  }, [state, view, pathId, lessonId, toast, applyState]);

  // ===== شاشة الإقلاع =====
  if (booting || !state) {
    return (
      <div className="min-h-screen bg-void flex flex-col items-center justify-center gap-4 px-6">
        <div
          className="w-10 h-10 rounded-full border-2 border-neon/20 animate-bootspin"
          style={{ borderTopColor: "#00ff9d" }}
        />
        <p dir="ltr" className="font-mono text-[11px] tracking-[3px] text-neon">
          INITIALIZING CYBERSHIELD LAB…
        </p>
        {bootErr ? (
          <div className="text-center">
            <p className="text-[13px] text-blood mb-3">{bootErr}</p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-neon border border-neon/40 rounded-lg px-4 py-2 hover:bg-neon/10 transition-colors"
            >
              <RefreshCw size={14} />
              إعادة المحاولة
            </button>
          </div>
        ) : (
          <p className="text-[11px] text-slate-600">جارٍ تجهيز بيئة المختبر الخاصة بك…</p>
        )}
      </div>
    );
  }

  return (
    <AppCtx.Provider value={api}>
      <div className="min-h-screen bg-void relative">
        {/* شبكة الخلفية */}
        <div className="pointer-events-none fixed inset-0 z-0 cyber-grid" />

        {/* الشريط الجانبي — سطح المكتب */}
        <aside className="hidden md:flex flex-col fixed inset-y-0 right-0 w-64 border-l border-line bg-panel/80 backdrop-blur-md z-30">
          <div className="flex items-center gap-3 px-5 py-5 border-b border-line">
            <span className="w-10 h-10 rounded-xl bg-neon/10 border border-neon/30 flex items-center justify-center">
              <Shield size={20} className="text-neon" />
            </span>
            <div>
              <h1 className="font-display font-bold text-white text-[15px] leading-tight">الدرع السيبراني</h1>
              <p dir="ltr" className="font-mono text-[9.5px] text-slate-500 tracking-wider">
                CYBERSHIELD ACADEMY
              </p>
            </div>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-1">
            {NAV.map((n) => {
              const Icon = n.icon;
              const active = view === n.id || (n.id === "paths" && view === "lesson");
              return (
                <button
                  key={n.id}
                  onClick={() => api.goto(n.id)}
                  className={`w-full flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-[13px] font-semibold transition-all ${
                    active
                      ? "bg-neon/10 text-neon border border-neon/30"
                      : "text-slate-400 hover:text-white hover:bg-white/[0.04] border border-transparent"
                  }`}
                >
                  <Icon size={17} />
                  {n.label}
                  {active && <span className="mr-auto w-1.5 h-1.5 rounded-full bg-neon animate-pulse-dot" />}
                </button>
              );
            })}
          </nav>

          {/* بطاقة المستخدم */}
          <button
            onClick={() => api.goto("profile")}
            className="m-3 flex items-center gap-3 rounded-xl border border-line bg-panel2/60 p-3 hover:border-neon/40 transition-colors text-right"
          >
            <UserAvatar name={state.user.name} avatar={state.user.avatar} size={38} />
            <div className="min-w-0 flex-1">
              <p className="text-[12.5px] font-bold text-white truncate">{state.user.name}</p>
              <p className="text-[10.5px] text-slate-500">{levelTitle(state.user.xp)} • {state.user.xp.toLocaleString("en-US")} نقطة</p>
            </div>
          </button>
        </aside>

        {/* الترويسة — الجوال */}
        <header className="md:hidden sticky top-0 z-40 border-b border-line bg-panel/90 backdrop-blur-md">
          <div className="flex items-center gap-3 px-4 py-3">
            <span className="w-9 h-9 rounded-lg bg-neon/10 border border-neon/30 flex items-center justify-center shrink-0">
              <Shield size={18} className="text-neon" />
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="font-display font-bold text-white text-[14px] leading-tight">الدرع السيبراني</h1>
              <p className="text-[9px] text-slate-500">{levelTitle(state.user.xp)} • {state.user.xp.toLocaleString("en-US")} نقطة</p>
            </div>
            <button
              onClick={() => api.goto("board")}
              aria-label="لوحة الصدارة"
              className="w-9 h-9 rounded-lg border border-line flex items-center justify-center text-gold hover:border-gold/50 transition-colors"
            >
              <Trophy size={16} />
            </button>
            <button onClick={() => api.goto("profile")} aria-label="الصفحة الشخصية" className="shrink-0">
              <UserAvatar name={state.user.name} avatar={state.user.avatar} size={34} />
            </button>
          </div>
        </header>

        {/* المحتوى */}
        <main className="relative z-10 md:mr-64 px-4 md:px-7 py-5 md:py-7 pb-28 md:pb-12 max-w-[1200px]">
          {view === "dash" && <Dashboard />}
          {view === "paths" && <PathsView />}
          {view === "lesson" && <LessonView />}
          {view === "ctf" && <ChallengesView />}
          {view === "term" && <TerminalView />}
          {view === "board" && <LeaderboardView />}
          {view === "profile" && <ProfileView />}
        </main>

        {/* شريط التنقل السفلي — الجوال */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-line bg-panel/95 backdrop-blur-md safe-bottom">
          <div className="flex items-stretch justify-around px-1 py-1.5">
            {MOBILE_NAV.map((n) => {
              const Icon = n.icon;
              const active = view === n.id || (n.id === "paths" && view === "lesson");
              return (
                <button
                  key={n.id}
                  onClick={() => api.goto(n.id)}
                  className="flex flex-col items-center gap-1 px-2 py-1.5 rounded-lg min-w-[56px] transition-colors"
                  style={{ color: active ? "#00ff9d" : "#64748b" }}
                  aria-label={n.label}
                >
                  <Icon size={20} />
                  <span className="text-[9.5px] font-semibold">{n.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* الإشعارات */}
        <ToastStack toasts={toasts} />

        {/* تحدّي «عين الفاحص» — علم مخفي في شجرة العناصر */}
        <div hidden data-secret="flag{xss_1n_sp3ct0r}" aria-hidden="true" />
      </div>
    </AppCtx.Provider>
  );
}
