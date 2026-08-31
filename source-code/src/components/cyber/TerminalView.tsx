"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Terminal, ListChecks, CheckCircle2, ChevronDown } from "lucide-react";
import {
  FILES,
  MD5_DB,
  SCAN_TARGETS,
  TERM_TASKS,
  QUICK_CMDS,
} from "@/lib/data/terminal";
import { useApp } from "./context";
import { Panel } from "./ui";

interface TLine {
  k: "cmd" | "out" | "dim" | "ok" | "err" | "warn" | "accent";
  t: string;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ===== أدوات فك التشفير (متصفح) =====
const rot13s = (s: string) =>
  s.replace(/[a-z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 97 + 13) % 26) + 97))
    .replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 65 + 13) % 26) + 65));

const caesarShift = (s: string, k: number) =>
  s.replace(/[a-z]/g, (c) => String.fromCharCode((((c.charCodeAt(0) - 97 - k) % 26) + 26) % 26 + 97));

const fromHex = (h: string) => {
  let r = "";
  for (let i = 0; i + 1 < h.length; i += 2)
    r += String.fromCharCode(parseInt(h.substr(i, 2), 16));
  return r;
};

const b64decode = (s: string) => {
  try {
    return new TextDecoder().decode(Uint8Array.from(atob(s.trim()), (c) => c.charCodeAt(0)));
  } catch {
    return null;
  }
};

const b64encode = (s: string) => {
  try {
    return btoa(String.fromCharCode(...new TextEncoder().encode(s)));
  } catch {
    return null;
  }
};

const HELP_LINES: TLine[] = [
  { k: "dim", t: "أوامر مختبر الدرع السيبراني:" },
  { k: "out", t: "" },
  { k: "out", t: "  help                 عرض هذه القائمة" },
  { k: "out", t: "  ls [-a]              عرض الملفات (‎-a يشمل المخفية)" },
  { k: "out", t: "  cat <ملف>            عرض محتوى ملف" },
  { k: "out", t: "  scan <هدف>           فحص المنافذ — مثال: scan 192.168.1.1" },
  { k: "out", t: "  ping <مضيف>          اختبار الوصول" },
  { k: "out", t: "  decode <بصمة>        فك بصمة MD5 معروفة" },
  { k: "out", t: "  b64d/b64e <نص>       فك/ترميز Base64" },
  { k: "out", t: "  rot13 <نص>           تحويل ROT13" },
  { k: "out", t: "  hexd <سداسي>         تحويل hex إلى نص" },
  { k: "out", t: "  caesar <نص> [إزاحة]  فك شيفرة قيصر (بلا إزاحة: كل الاحتمالات)" },
  { k: "out", t: "  jwt <رمز>            فك حمولة JWT" },
  { k: "out", t: "  xor <سداسي> <مفتاح>  فك شيفرة XOR" },
  { k: "out", t: "  strings <ملف>        استخراج النصوص من ملف ثنائي" },
  { k: "out", t: "  file <ملف>           فحص نوع الملف الحقيقي" },
  { k: "out", t: "  find | grep <نمط>    البحث في نظام الملفات" },
  { k: "out", t: "  whoami | date | echo | history | banner | clear" },
  { k: "out", t: "" },
  { k: "dim", t: "نظام الملفات فيه ملفات تمرين — بعضها مخفي، وبعضها يحمل أسراراً." },
];

const BANNER = [
  "   ____            _                _____ _               ",
  "  / ___|   _ _ __ | |__   ___ _ __ / ____| | __ ___   ___ ",
  " | |  | | | | '_ \\| '_ \\ / _ \\ '__| (___ | |/ _` \\ \\ / / \\",
  " | |__| |_| | |_) | | | |  __/ |   \\___ \\| | (_| |\\ V /  ",
  "  \\____\\__, | .__/|_| |_|\\___|_|   ____) |_|\\__,_| \\_/   ",
  "      |___/|_|                 |_____/                    ",
];

export default function TerminalView() {
  const app = useApp();
  const [lines, setLines] = useState<TLine[]>([
    { k: "dim", t: "CyberShield Lab v2.1 — بيئة تدريب معزولة" },
    { k: "dim", t: "اكتب help لعرض الأوامر، أو ابدأ بفحص: scan 192.168.1.1" },
    { k: "out", t: "" },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [showTasks, setShowTasks] = useState(false);

  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [lines]);

  const push = useCallback((...ls: TLine[]) => setLines((p) => [...p, ...ls]), []);

  // إتمام مهمة عند تحقق الشرط
  const maybeTask = useCallback(
    async (taskId: string) => {
      const done = app.state.termTasks.some((t) => t.taskId === taskId);
      if (done) return;
      try {
        await app.completeTask(taskId);
      } catch {
        /* تجاهل */
      }
    },
    [app],
  );

  const exec = useCallback(
    async (raw: string) => {
      const cmdline = raw.trim();
      if (!cmdline) return;
      push({ k: "cmd", t: cmdline });
      setHistory((h) => [...h, cmdline]);
      setHistIdx(-1);

      const [cmd, ...args] = cmdline.split(/\s+/);
      const arg = args.join(" ");
      setBusy(true);

      try {
        switch (cmd.toLowerCase()) {
          case "help":
            push(...HELP_LINES);
            break;

          case "clear":
            setLines([]);
            break;

          case "banner":
            BANNER.forEach((b) => push({ k: "accent", t: b }));
            break;

          case "date":
            push({
              k: "out",
              t: new Date().toLocaleString("ar", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              }),
            });
            break;

          case "echo":
            push({ k: "out", t: arg || "" });
            break;

          case "whoami":
            push({ k: "accent", t: app.state.user.secretName || app.state.user.name });
            push({ k: "dim", t: "متدرب في أكاديمية الدرع السيبراني" });
            break;

          case "history":
            history.forEach((h, i) => push({ k: "out", t: `  ${i + 1}  ${h}` }));
            break;

          case "ls": {
            const showAll = args.includes("-a") || args.includes("-la") || args.includes("-al");
            const names = Object.keys(FILES).sort();
            const visible = showAll ? names : names.filter((n) => !n.startsWith("."));
            push({ k: "dim", t: showAll ? "جميع الملفات (مع المخفية):" : "الملفات:" });
            push({ k: "out", t: visible.join("   ") });
            if (!showAll)
              push({ k: "dim", t: "تلميح: قد يكون هناك ما لا تراه — جرّب ls -a" });
            else await maybeTask("t-hidden");
            break;
          }

          case "cat": {
            const fname = args[0];
            if (!fname) push({ k: "err", t: "الاستخدام: cat <ملف>" });
            else if (!(fname in FILES)) push({ k: "err", t: `cat: ${fname}: لا يوجد ملف بهذا الاسم` });
            else {
              const content = FILES[fname];
              content.split("\n").forEach((l) => push({ k: "out", t: l }));
              if (fname === ".flag.txt") await maybeTask("t-flag");
            }
            break;
          }

          case "find":
            push({ k: "dim", t: "نتائج البحث في /root:" });
            Object.keys(FILES)
              .sort()
              .forEach((f) => push({ k: "out", t: `  ./${f}` }));
            break;

          case "grep": {
            const pat = args[0];
            if (!pat) push({ k: "err", t: "الاستخدام: grep <نمط> [ملف]" });
            else {
              let hits = 0;
              for (const [f, c] of Object.entries(FILES)) {
                if (c.toLowerCase().includes(pat.toLowerCase())) {
                  c.split("\n")
                    .filter((l) => l.toLowerCase().includes(pat.toLowerCase()))
                    .forEach((l) => {
                      push({ k: "out", t: `${f}: ${l}` });
                      hits++;
                    });
                }
              }
              if (!hits) push({ k: "dim", t: "لا نتائج مطابقة" });
            }
            break;
          }

          case "scan":
          case "nmap": {
            const target = args[0];
            if (!target) {
              push({ k: "err", t: "الاستخدام: scan <هدف> — مثال: scan 192.168.1.1" });
              break;
            }
            push({ k: "dim", t: `Starting port scan on ${target} ...` });
            await sleep(700);
            push({ k: "dim", t: " resolving host ... done" });
            await sleep(500);
            const t = SCAN_TARGETS.find((x) => x.host === target);
            if (t) {
              push({ k: "ok", t: `Host ${t.host} (${t.name}) is up — ${t.ports.length} open ports:` });
              await sleep(600);
              push({ k: "out", t: "" });
              push({ k: "accent", t: "PORT      STATE   SERVICE      VERSION" });
              for (const p of t.ports) {
                await sleep(320);
                push({
                  k: "out",
                  t: `${String(p.port).padEnd(9)}open    ${p.svc.padEnd(12)} ${p.ver}`,
                });
              }
              push({ k: "out", t: "" });
              push({ k: "dim", t: `Scan done: 1 host up, ${t.ports.length} open ports found.` });
              if (t.host === "192.168.1.1") await maybeTask("t-scan");
            } else {
              push({ k: "warn", t: `Host ${target} seems down or unreachable in the lab.` });
              push({ k: "dim", t: "أهداف التدريب المتاحة: 192.168.1.1 ، 10.10.14.20 ، 127.0.0.1" });
            }
            break;
          }

          case "ping": {
            const host = args[0] || "127.0.0.1";
            push({ k: "dim", t: `PING ${host} 56 bytes of data:` });
            for (let i = 1; i <= 4; i++) {
              await sleep(420);
              push({ k: "out", t: `64 bytes from ${host}: icmp_seq=${i} ttl=64 time=${(Math.random() * 20 + 2).toFixed(1)} ms` });
            }
            push({ k: "ok", t: `--- ${host} ping statistics --- 4 packets transmitted, 4 received, 0% loss` });
            break;
          }

          case "decode": {
            const h = args[0]?.toLowerCase();
            if (!h) push({ k: "err", t: "الاستخدام: decode <بصمة MD5>" });
            else if (MD5_DB[h]) {
              push({ k: "ok", t: `[+] cracked: ${h} → "${MD5_DB[h]}"` });
              await maybeTask("t-decode");
            } else push({ k: "warn", t: "لم تُعثر عليها في قاعدة البيانات المحلية — جرّب بصمات ملف hashes.txt" });
            break;
          }

          case "b64d": {
            if (!arg) push({ k: "err", t: "الاستخدام: b64d <نص Base64>" });
            else {
              const r = b64decode(arg);
              if (r === null) push({ k: "err", t: "قيمة Base64 غير صالحة" });
              else {
                push({ k: "ok", t: `[decoded] ${r}` });
              }
            }
            break;
          }

          case "b64e": {
            if (!arg) push({ k: "err", t: "الاستخدام: b64e <نص>" });
            else {
              const r = b64encode(arg);
              if (r === null) push({ k: "err", t: "تعذر الترميز" });
              else push({ k: "ok", t: `[encoded] ${r}` });
            }
            break;
          }

          case "rot13": {
            if (!arg) push({ k: "err", t: "الاستخدام: rot13 <نص>" });
            else {
              const r = rot13s(arg);
              push({ k: "ok", t: `[rot13] ${r}` });
              if (r.toLowerCase().includes("flag{rot13")) await maybeTask("t-rot13");
            }
            break;
          }

          case "hexd": {
            const h = arg.replace(/\s+/g, "");
            if (!h) push({ k: "err", t: "الاستخدام: hexd <سلسلة سداسية>" });
            else if (!/^[0-9a-fA-F]+$/.test(h) || h.length % 2 !== 0)
              push({ k: "err", t: "سلسلة سداسية غير صالحة" });
            else {
              const r = fromHex(h);
              push({ k: "ok", t: `[decoded] ${r}` });
              if (r.toLowerCase().includes("flag{hex")) await maybeTask("t-hex");
            }
            break;
          }

          case "caesar": {
            const shift = args[args.length - 1];
            const hasShift = shift && /^\d+$/.test(shift);
            const text = hasShift ? args.slice(0, -1).join(" ") : arg;
            if (!text) push({ k: "err", t: "الاستخدام: caesar <نص> [إزاحة]" });
            else if (hasShift) {
              const k = parseInt(shift, 10);
              push({ k: "ok", t: `[caesar -${k}] ${caesarShift(text, k)}` });
            } else {
              push({ k: "dim", t: "كل الاحتمالات (الإزاحة المستخدمة قبل كل سطر):" });
              for (let k = 1; k <= 25; k++)
                push({ k: "out", t: `  ${String(k).padStart(2)} → ${caesarShift(text, k)}` });
            }
            break;
          }

          case "jwt": {
            const tok = args[0];
            if (!tok) push({ k: "err", t: "الاستخدام: jwt <token>" });
            else {
              const parts = tok.split(".");
              if (parts.length !== 3) push({ k: "err", t: "رمز JWT غير صالح (يُفصل بثلاثة أجزاء بنقاط)" });
              else {
                try {
                  const dec = (s: string) => {
                    const b = s.replace(/-/g, "+").replace(/_/g, "/");
                    const pad = b + "=".repeat((4 - (b.length % 4)) % 4);
                    return atob(pad);
                  };
                  const header = JSON.parse(dec(parts[0]));
                  const payload = JSON.parse(dec(parts[1]));
                  push({ k: "ok", t: "[header]  " + JSON.stringify(header) });
                  push({ k: "ok", t: "[payload] " + JSON.stringify(payload, null, 2) });
                  push({ k: "dim", t: "⚠ التوقيع لم يُتحقق — هذه للعرض التعليمي فقط" });
                  if (JSON.stringify(payload).toLowerCase().includes("flag{jwt"))
                    await maybeTask("t-jwt");
                } catch {
                  push({ k: "err", t: "تعذر فك الحمولة — تأكد من نسخ الرمز كاملاً" });
                }
              }
            }
            break;
          }

          case "xor": {
            const h = args[0]?.replace(/\s+/g, "");
            const key = args[1];
            if (!h || !key) push({ k: "err", t: "الاستخدام: xor <سداسي> <مفتاح>" });
            else if (!/^[0-9a-fA-F]+$/.test(h) || h.length % 2 !== 0)
              push({ k: "err", t: "سلسلة سداسية غير صالحة" });
            else {
              const cipher = fromHex(h);
              const r = [...cipher]
                .map((c, i) => String.fromCharCode(c.charCodeAt(0) ^ key.charCodeAt(i % key.length)))
                .join("");
              push({ k: "ok", t: `[xor key="${key}"] ${r}` });
              if (r.toLowerCase().includes("flag{x0r")) await maybeTask("t-xor");
            }
            break;
          }

          case "strings": {
            const fname = args[0];
            if (!fname) push({ k: "err", t: "الاستخدام: strings <ملف>" });
            else if (!(fname in FILES)) push({ k: "err", t: `strings: ${fname}: لا يوجد ملف بهذا الاسم` });
            else {
              const found = FILES[fname].match(/[\x20-\x7E\u0600-\u06FF]{4,}/g) ?? [];
              if (!found.length) push({ k: "dim", t: "لا سلاسل نصية قابلة للطباعة" });
              else found.forEach((s) => push({ k: "out", t: s }));
              if (fname === "secret.jpg") await maybeTask("t-strings");
            }
            break;
          }

          case "file": {
            const fname = args[0];
            if (!fname) push({ k: "err", t: "الاستخدام: file <ملف>" });
            else if (!(fname in FILES)) push({ k: "err", t: `file: ${fname}: لا يوجد ملف بهذا الاسم` });
            else {
              const c = FILES[fname];
              if (c.startsWith("\u00ff\u00d8\u00ff"))
                push({ k: "out", t: `${fname}: JPEG image data (تنبيه: حجم أكبر من المتوقع — فحصه بـ strings)` });
              else if (fname.endsWith(".py")) push({ k: "out", t: `${fname}: Python script text executable` });
              else if (fname.endsWith(".md") || fname.endsWith(".txt"))
                push({ k: "out", t: `${fname}: ASCII text` });
              else if (fname === "payload.bin")
                push({ k: "out", t: `${fname}: data (hex-encoded payload — جرّب hexd)` });
              else push({ k: "out", t: `${fname}: data` });
            }
            break;
          }

          case "sudo":
            push({ k: "err", t: "متدرب ليس في ملف sudoers. سيُبلَّغ عن هذا الحادث." });
            break;

          case "ssh":
            push({ k: "dim", t: `ssh: connecting to ${args[0] || "host"} ...` });
            await sleep(800);
            push({ k: "warn", t: "Connection refused — حسابات الدخول معطلة في بيئة التدريب" });
            break;

          case "hydra":
          case "john":
            push({ k: "dim", t: "أداة كسر كلمات المرور معطلة في البيئة المعزولة." });
            push({ k: "dim", t: "تدرّب على فك البصمات عبر: decode <بصمة md5>" });
            break;

          default:
            push({ k: "err", t: `${cmd}: أمر غير معروف — اكتب help لعرض الأوامر` });
        }
      } finally {
        setBusy(false);
      }
    },
    [push, history, maybeTask, app.state.user, app.state.termTasks],
  );

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !busy) {
      const v = input;
      setInput("");
      exec(v);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      const idx = histIdx === -1 ? history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(idx);
      setInput(history[idx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx === -1) return;
      const idx = histIdx + 1;
      if (idx >= history.length) {
        setHistIdx(-1);
        setInput("");
      } else {
        setHistIdx(idx);
        setInput(history[idx]);
      }
    }
  };

  const doneCount = app.state.termTasks.filter((t) =>
    TERM_TASKS.some((x) => x.id === t.taskId),
  ).length;

  return (
    <div className="view-in">
      <div className="mb-4 md:mb-5">
        <h1 className="font-display text-xl md:text-2xl font-bold text-white flex items-center gap-2">
          <Terminal size={22} className="text-ice" />
          مختبر الطرفية
        </h1>
        <p className="text-[12.5px] text-slate-500 mt-1">
          بيئة لينكس تدريبية معزولة — نفّذ الأوامر وأكمل المهام لتربح نقاط الخبرة
        </p>
      </div>

      <div className="grid lg:grid-cols-[1fr_280px] gap-4 items-start">
        {/* نافذة الطرفية */}
        <Panel className="overflow-hidden !p-0">
          <div className="flex items-center gap-2 px-4 py-2.5 border-b border-line bg-panel2/70">
            <span className="flex gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
              <span className="w-3 h-3 rounded-full bg-[#febc2e]" />
              <span className="w-3 h-3 rounded-full bg-[#28c840]" />
            </span>
            <span dir="ltr" className="font-mono text-[11px] text-slate-500 mx-auto">
              root@cybershield: ~/lab
            </span>
          </div>
          <div
            ref={bodyRef}
            onClick={() => inputRef.current?.focus()}
            className="relative h-[420px] md:h-[480px] overflow-y-auto p-3.5 font-mono text-[12.5px] leading-[1.75] cursor-text bg-[#060b10]"
          >
            <div className="absolute inset-0 scanlines pointer-events-none" />
            <div
              className="absolute left-0 right-0 h-16 term-sweep pointer-events-none"
              style={{ background: "linear-gradient(to bottom, transparent, rgba(0,255,157,0.03), transparent)" }}
            />
            {lines.map((l, i) => (
              <div
                key={i}
                dir={l.k === "cmd" ? "ltr" : "auto"}
                className={`whitespace-pre-wrap break-words line-in ${
                  l.k === "cmd"
                    ? "text-white"
                    : l.k === "dim"
                      ? "text-slate-500"
                      : l.k === "ok"
                        ? "text-neon"
                        : l.k === "err"
                          ? "text-blood"
                          : l.k === "warn"
                            ? "text-gold"
                            : l.k === "accent"
                              ? "text-ice"
                              : "text-slate-300"
                }`}
              >
                {l.k === "cmd" ? `root@cybershield:~# ${l.t}` : l.t || "\u00A0"}
              </div>
            ))}
            {/* سطر الإدخال */}
            <div dir="ltr" className="flex items-center gap-1.5 text-white">
              <span className="text-neon shrink-0">root@cybershield:~#</span>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKey}
                disabled={busy}
                spellCheck={false}
                autoComplete="off"
                autoCapitalize="off"
                className="flex-1 bg-transparent outline-none text-white caret-[#00ff9d] disabled:opacity-50 font-mono"
                aria-label="سطر أوامر الطرفية"
              />
              {busy && <span className="text-slate-600 text-[11px] animate-pulse">...</span>}
            </div>
          </div>
        </Panel>

        {/* المهام — جانبية على الشاشات الكبيرة */}
        <Panel className="hidden lg:block p-4 sticky top-4">
          <h3 className="font-display font-bold text-[14px] text-white flex items-center gap-2 mb-3">
            <ListChecks size={16} className="text-gold" />
            مهام المختبر
            <span className="text-[11px] text-slate-500 mr-auto">
              {doneCount}/{TERM_TASKS.length}
            </span>
          </h3>
          <div className="space-y-2 max-h-[400px] overflow-y-auto pl-1">
            {TERM_TASKS.map((t) => {
              const done = app.state.termTasks.some((x) => x.taskId === t.id);
              return (
                <div
                  key={t.id}
                  className={`rounded-lg border p-3 text-[12px] leading-relaxed transition-colors ${
                    done ? "border-neon/30 bg-neon/[0.05] text-slate-400" : "border-line bg-panel2/40 text-slate-300"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {done ? (
                      <CheckCircle2 size={15} className="text-neon shrink-0 mt-0.5" />
                    ) : (
                      <span className="w-[15px] h-[15px] rounded-full border-2 border-slate-600 shrink-0 mt-0.5" />
                    )}
                    <span className="flex-1">{t.label}</span>
                    <span dir="ltr" className="font-mono text-[10.5px] text-gold shrink-0">
                      +{t.xp}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>

        {/* المهام — قابلة للطي على الجوال */}
        <Panel className="lg:hidden !p-0 overflow-hidden">
          <button
            onClick={() => setShowTasks((s) => !s)}
            className="w-full flex items-center gap-2 px-4 py-3 text-right font-display font-bold text-[13.5px] text-white"
          >
            <ListChecks size={15} className="text-gold" />
            مهام المختبر
            <span className="text-[11px] text-slate-500">
              {doneCount}/{TERM_TASKS.length}
            </span>
            <ChevronDown
              size={16}
              className={`mr-auto text-slate-500 transition-transform ${showTasks ? "rotate-180" : ""}`}
            />
          </button>
          {showTasks && (
            <div className="px-3 pb-3 space-y-2 max-h-64 overflow-y-auto view-in">
              {TERM_TASKS.map((t) => {
                const done = app.state.termTasks.some((x) => x.taskId === t.id);
                return (
                  <div
                    key={t.id}
                    className={`rounded-lg border p-2.5 text-[12px] leading-relaxed ${
                      done ? "border-neon/30 bg-neon/[0.05] text-slate-400" : "border-line bg-panel2/40 text-slate-300"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {done ? (
                        <CheckCircle2 size={14} className="text-neon shrink-0 mt-0.5" />
                      ) : (
                        <span className="w-[14px] h-[14px] rounded-full border-2 border-slate-600 shrink-0 mt-1" />
                      )}
                      <span className="flex-1">{t.label}</span>
                      <span dir="ltr" className="font-mono text-[10.5px] text-gold shrink-0">
                        +{t.xp}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>
      </div>

      {/* أوامر سريعة */}
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {QUICK_CMDS.map((q) => (
          <button
            key={q}
            onClick={() => {
              if (!busy) exec(q);
            }}
            dir="ltr"
            className="shrink-0 font-mono text-[11px] px-3 py-1.5 rounded-full border border-line bg-panel text-slate-400 hover:border-ice/50 hover:text-ice transition-colors"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
