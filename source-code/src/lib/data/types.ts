// ===== أنواع البيانات المشتركة للمنهج التعليمي والتحديات =====

export type LessonLevel = "مبتدئ" | "متوسط" | "متقدم";
export type PathAccent = "neon" | "ice" | "blood" | "gold";

export interface LessonSection {
  title: string;
  body: string[];
  code?: string;
  list?: string[];
}

export interface Quiz {
  question: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface Lesson {
  id: string;
  title: string;
  dur: string;
  min: number;
  level: LessonLevel;
  xp: number;
  intro: string;
  sections: LessonSection[];
  keyPoints: string[];
  quiz: Quiz;
}

export interface Path {
  id: string;
  code: string;
  title: string;
  desc: string;
  icon: string;
  accent: PathAccent;
  lessons: Lesson[];
}

export const ACCENT_HEX: Record<PathAccent, string> = {
  neon: "#00ff9d",
  ice: "#38e8ff",
  blood: "#ff4d6b",
  gold: "#ffb454",
};

export const LEVEL_XP: Record<LessonLevel, number> = {
  "مبتدئ": 100,
  "متوسط": 150,
  "متقدم": 200,
};

// ===== نظام الخبرة والمستويات =====
export const XP_PER_LEVEL = 1500;
export const LEVEL_TITLES = [
  "مبتدئ",
  "متدرب",
  "ممارس",
  "محترف",
  "خبير",
  "أستاذ",
  "أسطورة",
];

export const levelOf = (xp: number) =>
  Math.min(Math.floor(xp / XP_PER_LEVEL), LEVEL_TITLES.length - 1);

export const levelTitle = (xp: number) => LEVEL_TITLES[levelOf(xp)];

export const levelProgress = (xp: number) => {
  const lvl = levelOf(xp);
  if (lvl >= LEVEL_TITLES.length - 1) return { pct: 100, remaining: 0, lvl };
  const inLevel = xp % XP_PER_LEVEL;
  return {
    pct: Math.round((inLevel / XP_PER_LEVEL) * 100),
    remaining: XP_PER_LEVEL - inLevel,
    lvl,
  };
};
