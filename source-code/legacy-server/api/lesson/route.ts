import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { findLesson } from "@/lib/data";
import { getFullState } from "@/lib/server-state";

// POST /api/lesson — تسجيل تقدم الدرس أو إكماله بعد اجتياز الاختبار
// body: { token, lessonId, action: "view" | "complete" }
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const token = String(body?.token ?? "");
    const lessonId = String(body?.lessonId ?? "");
    const action = body?.action === "complete" ? "complete" : "view";

    const found = findLesson(lessonId);
    if (!found)
      return NextResponse.json({ ok: false, error: "درس غير معروف" }, { status: 404 });

    const user = await db.user.findUnique({ where: { token } });
    if (!user)
      return NextResponse.json({ ok: false, error: "المستخدم غير موجود" }, { status: 404 });

    const existing = await db.lessonProgress.findUnique({
      where: { userId_lessonId: { userId: user.id, lessonId } },
    });

    let earnedXp = 0;
    let alreadyDone = false;

    if (existing) {
      alreadyDone = existing.status === "done";
      if (action === "complete" && !alreadyDone) {
        await db.lessonProgress.update({
          where: { id: existing.id },
          data: { status: "done", earnedXp: found.lesson.xp },
        });
        await db.user.update({
          where: { id: user.id },
          data: { xp: { increment: found.lesson.xp } },
        });
        earnedXp = found.lesson.xp;
      }
    } else {
      if (action === "complete") {
        await db.lessonProgress.create({
          data: {
            userId: user.id,
            lessonId,
            status: "done",
            earnedXp: found.lesson.xp,
          },
        });
        await db.user.update({
          where: { id: user.id },
          data: { xp: { increment: found.lesson.xp } },
        });
        earnedXp = found.lesson.xp;
      } else {
        await db.lessonProgress.create({
          data: { userId: user.id, lessonId, status: "progress", earnedXp: 0 },
        });
      }
    }

    const state = await getFullState(user.id);
    return NextResponse.json({
      ok: true,
      earnedXp,
      alreadyDone: alreadyDone || (action === "view" && existing?.status === "done"),
      state,
    });
  } catch {
    return NextResponse.json({ ok: false, error: "خطأ في الخادم" }, { status: 500 });
  }
}
