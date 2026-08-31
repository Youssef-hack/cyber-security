import { db } from "@/lib/db";

export interface FullState {
  user: {
    id: string;
    name: string;
    secretName: string;
    avatar: string | null;
    xp: number;
    createdAt: string;
  };
  lessons: { lessonId: string; status: string }[];
  challenges: { challengeId: string; points: number }[];
  termTasks: { taskId: string }[];
}

export async function getFullState(userId: string): Promise<FullState> {
  const [user, lessons, challenges, termTasks] = await Promise.all([
    db.user.findUnique({ where: { id: userId } }),
    db.lessonProgress.findMany({ where: { userId } }),
    db.solvedChallenge.findMany({ where: { userId } }),
    db.terminalTaskDone.findMany({ where: { userId } }),
  ]);
  if (!user) throw new Error("USER_NOT_FOUND");
  return {
    user: {
      id: user.id,
      name: user.name,
      secretName: user.secretName,
      avatar: user.avatar,
      xp: user.xp,
      createdAt: user.createdAt.toISOString(),
    },
    lessons: lessons.map((l) => ({ lessonId: l.lessonId, status: l.status })),
    challenges: challenges.map((c) => ({
      challengeId: c.challengeId,
      points: c.points,
    })),
    termTasks: termTasks.map((t) => ({ taskId: t.taskId })),
  };
}

export async function findOrCreateUser(token: string) {
  if (!token || typeof token !== "string" || token.length < 8 || token.length > 80) {
    throw new Error("BAD_TOKEN");
  }
  const existing = await db.user.findUnique({ where: { token } });
  if (existing) return existing;
  return db.user.create({
    data: {
      token,
      name: "متدرب جديد",
      secretName: "",
      xp: 0,
    },
  });
}
