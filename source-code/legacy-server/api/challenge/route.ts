import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { findChallenge, flagMatch } from "@/lib/data/challenges";
import { getFullState } from "@/lib/server-state";

// POST /api/challenge — تقديم علم لحل تحدٍّ
// body: { token, challengeId, flag }
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const token = String(body?.token ?? "");
    const challengeId = String(body?.challengeId ?? "");
    const submitted = String(body?.flag ?? "");

    const challenge = findChallenge(challengeId);
    if (!challenge)
      return NextResponse.json({ ok: false, error: "تحدٍّ غير معروف" }, { status: 404 });

    const user = await db.user.findUnique({ where: { token } });
    if (!user)
      return NextResponse.json({ ok: false, error: "المستخدم غير موجود" }, { status: 404 });

    const existing = await db.solvedChallenge.findUnique({
      where: { userId_challengeId: { userId: user.id, challengeId } },
    });

    if (existing) {
      const state = await getFullState(user.id);
      return NextResponse.json({
        ok: true,
        correct: true,
        alreadySolved: true,
        earnedXp: 0,
        state,
      });
    }

    if (!flagMatch(submitted, challenge.flag)) {
      return NextResponse.json({ ok: true, correct: false, state: null });
    }

    await db.solvedChallenge.create({
      data: { userId: user.id, challengeId, points: challenge.pts },
    });
    await db.user.update({
      where: { id: user.id },
      data: { xp: { increment: challenge.pts } },
    });

    const state = await getFullState(user.id);
    return NextResponse.json({
      ok: true,
      correct: true,
      alreadySolved: false,
      earnedXp: challenge.pts,
      state,
    });
  } catch {
    return NextResponse.json({ ok: false, error: "خطأ في الخادم" }, { status: 500 });
  }
}
