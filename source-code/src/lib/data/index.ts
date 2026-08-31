import { WEB_PATH } from "./path-web";
import { NET_PATH } from "./path-net";
import { LINUX_PATH } from "./path-linux";
import { CRYPTO_PATH } from "./path-crypto";
import { FORENSICS_PATH } from "./path-forensics";
import type { Lesson, Path } from "./types";

export * from "./types";

// ═══════════ جميع المسارات التعليمية ═══════════
export const PATHS: Path[] = [
  WEB_PATH,
  NET_PATH,
  LINUX_PATH,
  CRYPTO_PATH,
  FORENSICS_PATH,
];

export const ALL_LESSONS: Lesson[] = PATHS.flatMap((p) =>
  p.lessons.map((l) => ({ ...l })),
);

export const LESSON_COUNT = ALL_LESSONS.length;

export const TOTAL_MINUTES = ALL_LESSONS.reduce((s, l) => s + l.min, 0);

export const findPath = (id: string) => PATHS.find((p) => p.id === id);

export const findLesson = (id: string) =>
  PATHS.flatMap((p) =>
    p.lessons.map((l) => ({ lesson: l, path: p })),
  ).find((x) => x.lesson.id === id);

export const lessonXp = (id: string) => findLesson(id)?.lesson.xp ?? 0;
