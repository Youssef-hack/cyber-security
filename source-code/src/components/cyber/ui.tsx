"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bug,
  Network,
  Terminal,
  KeyRound,
  Search,
  Globe,
  Shield,
  Copy,
  Check,
  X,
  Zap,
} from "lucide-react";
import type { LessonLevel } from "@/lib/data/types";
import type { ToastKind } from "./context";

// ===== أيقونات أسماء المسارات =====
const DATA_ICONS = { bug: Bug, network: Network, terminal: Terminal, key: KeyRound, search: Search, globe: Globe };

export function DataIcon({ name, size = 22, style }: { name: string; size?: number; style?: React.CSSProperties }) {
  const C = DATA_ICONS[name as keyof typeof DATA_ICONS] ?? Shield;
  return <C size={size} style={style} aria-hidden />;
}

// ===== حاوية لوحة =====
export function Panel({
  children,
  className = "",
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`rounded-xl border border-line bg-panel/80 backdrop-blur-sm ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}

// ===== كتلة كود مع نسخ =====
export function CodeBlock({ code, title }: { code: string; title?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* تجاهل */
    }
  };
  return (
    <div dir="ltr" className="rounded-lg border border-line bg-[#060b10] overflow-hidden my-3">
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-line bg-panel2/60">
        <span className="text-[10px] tracking-wider text-slate-500 font-mono uppercase">
          {title ?? "shell"}
        </span>
        <button
          onClick={copy}
          className="flex items-center gap-1 text-[10.5px] text-slate-400 hover:text-neon transition-colors px-2 py-1 rounded"
          aria-label="نسخ"
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? "تم النسخ" : "نسخ"}
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-[12.5px] leading-relaxed font-mono text-[#a8e6ff] whitespace-pre">
        {code}
      </pre>
    </div>
  );
}

// ===== شارة المستوى =====
export function LevelBadge({ level }: { level: LessonLevel }) {
  const colors: Record<LessonLevel, string> = {
    "مبتدئ": "#00ff9d",
    "متوسط": "#ffb454",
    "متقدم": "#ff4d6b",
  };
  return (
    <span
      className="text-[10px] font-semibold px-2 py-0.5 rounded-full border"
      style={{ color: colors[level], borderColor: `${colors[level]}44`, background: `${colors[level]}12` }}
    >
      {level}
    </span>
  );
}

// ===== شريط تقدم =====
export function Bar({ pct, color = "#00ff9d", h = 6 }: { pct: number; color?: string; h?: number }) {
  return (
    <div className="w-full rounded-full bg-[#0d151f] overflow-hidden" style={{ height: h }}>
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: color, boxShadow: `0 0 8px ${color}66` }}
      />
    </div>
  );
}

// ===== شارة نقاط =====
export function XpPill({ xp }: { xp: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gold bg-gold/10 border border-gold/30 rounded-full px-2.5 py-0.5">
      <Zap size={11} />
      {xp.toLocaleString("en-US")}
    </span>
  );
}

// ===== أفاتار المستخدم =====
export function UserAvatar({
  name,
  avatar,
  size = 40,
  className = "",
}: {
  name: string;
  avatar?: string | null;
  size?: number;
  className?: string;
}) {
  const AV_COLORS = ["#00ff9d", "#38e8ff", "#ff4d6b", "#ffb454", "#9aa7b5"];
  const color = AV_COLORS[[...(name || "؟")].reduce((s, c) => s + c.charCodeAt(0), 0) % AV_COLORS.length];
  const initial = (name || "؟").trim().charAt(0);
  if (avatar) {
    return (
      <img
        src={avatar}
        alt="الصورة الشخصية"
        width={size}
        height={size}
        className={`rounded-full object-cover border-2 border-line ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      className={`rounded-full flex items-center justify-center font-display font-bold border-2 ${className}`}
      style={{
        width: size,
        height: size,
        color,
        borderColor: `${color}55`,
        background: `${color}14`,
        fontSize: size * 0.42,
      }}
      aria-hidden
    >
      {initial}
    </div>
  );
}

// ===== نافذة منبثقة مخصصة =====
export function Modal({
  open,
  onClose,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", h);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-[#020407]/80 backdrop-blur-sm" onClick={onClose} />
      <div
        className={`relative w-full ${wide ? "sm:max-w-2xl" : "sm:max-w-lg"} max-h-[88vh] overflow-y-auto
        rounded-t-2xl sm:rounded-2xl border border-line bg-panel shadow-2xl shadow-black/60
        animate-[modalIn.28s_cubic-bezier(.22,1,.36,1)]`}
        role="dialog"
        aria-modal="true"
      >
        <button
          onClick={onClose}
          className="absolute top-3 left-3 z-10 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="إغلاق"
        >
          <X size={18} />
        </button>
        {children}
      </div>
    </div>
  );
}

// ===== حزمة الإشعارات =====
export interface ToastItem {
  id: number;
  msg: string;
  kind: ToastKind;
}

export function ToastStack({ toasts }: { toasts: ToastItem[] }) {
  return (
    <div className="fixed bottom-24 md:bottom-6 inset-x-4 md:inset-x-auto md:left-6 z-[90] flex flex-col gap-2 items-center md:items-start pointer-events-none">
      {toasts.map((t) => {
        const c = t.kind === "ok" ? "#00ff9d" : t.kind === "err" ? "#ff4d6b" : "#38e8ff";
        return (
          <div
            key={t.id}
            dir="rtl"
            className="flex items-center gap-2.5 rounded-lg border bg-panel/95 backdrop-blur px-4 py-2.5 shadow-lg shadow-black/50 text-[13px] animate-[toastIn.3s_cubic-bezier(.22,1,.36,1)] max-w-md"
            style={{ borderColor: `${c}55`, color: "#e2e8f0" }}
          >
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: c, boxShadow: `0 0 6px ${c}` }} />
            {t.msg}
          </div>
        );
      })}
    </div>
  );
}

// ===== عداد متحرك =====
export function CountUp({ to, duration = 800 }: { to: number; duration?: number }) {
  const [v, setV] = useState(0);
  const ref = useRef(0);
  useEffect(() => {
    const start = ref.current;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setV(Math.round(start + (to - start) * eased));
      if (p < 1) raf = requestAnimationFrame(step);
      else ref.current = to;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, duration]);
  return <>{v.toLocaleString("en-US")}</>;
}
