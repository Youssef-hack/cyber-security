import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { findTermTask } from "@/lib/data/terminal";
import { getFullState } from "@/lib/server-state";

// POST /api/terminal-task — إتمام مهمة مختبر الطرفية (تُمنح مرة واحدة)
// body: { token, taskId }
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const token = String(body?.token ?? "");
    const taskId = String(body?.taskId ?? "");

    const task = findTermTask(taskId);
    if (!task)
      return NextResponse.json({ ok: false, error: "مهمة غير معروفة" }, { status: 404 });

    const user = await db.user.findUnique({ where: { token } });
    if (!user)
      return NextResponse.json({ ok: false, error: "المستخدم غير موجود" }, { status: 404 });

    const existing = await db.terminalTaskDone.findUnique({
      where: { userId_taskId: { userId: user.id, taskId } },
    });

    if (existing) {
      const state = await getFullState(user.id);
      return NextResponse.json({
        ok: true,
        alreadyDone: true,
        earnedXp: 0,
        state,
      });
    }

    await db.terminalTaskDone.create({
      data: { userId: user.id, taskId, earnedXp: task.xp },
    });
    await db.user.update({
      where: { id: user.id },
      data: { xp: { increment: task.xp } },
    });

    const state = await getFullState(user.id);
    return NextResponse.json({
      ok: true,
      alreadyDone: false,
      earnedXp: task.xp,
      state,
    });
  } catch {
    return NextResponse.json({ ok: false, error: "خطأ في الخادم" }, { status: 500 });
  }
}
