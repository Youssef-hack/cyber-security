"use client";

import { createContext, useContext } from "react";

// ===== حالة التطبيق المشتركة =====
export interface ClientUser {
  id: string;
  name: string;
  secretName: string;
  avatar: string | null;
  xp: number;
  createdAt: string;
}

export interface ClientState {
  user: ClientUser;
  lessons: { lessonId: string; status: string }[];
  challenges: { challengeId: string; points: number }[];
  termTasks: { taskId: string }[];
}

export type View = "dash" | "paths" | "lesson" | "ctf" | "term" | "board" | "profile";

export type ToastKind = "ok" | "err" | "info";

export interface AppApi {
  state: ClientState;
  view: View;
  pathId: string | null;
  lessonId: string | null;
  busy: boolean;
  goto: (view: View) => void;
  openPath: (pathId: string | null) => void;
  openLesson: (pathId: string, lessonId: string) => void;
  toast: (msg: string, kind?: ToastKind) => void;
  completeLesson: (lessonId: string) => Promise<void>;
  submitFlag: (challengeId: string, flag: string) => Promise<boolean>;
  completeTask: (taskId: string) => Promise<void>;
  saveProfile: (data: {
    name?: string;
    secretName?: string;
    avatar?: string | null;
  }) => Promise<boolean>;
  refresh: () => Promise<void>;
}

export const AppCtx = createContext<AppApi | null>(null);

export const useApp = (): AppApi => {
  const v = useContext(AppCtx);
  if (!v) throw new Error("AppCtx missing");
  return v;
};

// مساعدات مشتقة
export const derive = (s: ClientState) => {
  const doneSet = new Set(s.lessons.filter((l) => l.status === "done").map((l) => l.lessonId));
  const progressSet = new Set(
    s.lessons.filter((l) => l.status === "progress").map((l) => l.lessonId),
  );
  const solvedSet = new Set(s.challenges.map((c) => c.challengeId));
  const taskSet = new Set(s.termTasks.map((t) => t.taskId));
  return { doneSet, progressSet, solvedSet, taskSet };
};
