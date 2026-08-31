import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { findOrCreateUser, getFullState } from "@/lib/server-state";

// POST /api/user — إنشاء أو جلب المستخدم عبر رمز الجهاز
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const token = String(body?.token ?? "");
    const user = await findOrCreateUser(token);
    const state = await getFullState(user.id);
    return NextResponse.json({ ok: true, state });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "ERROR";
    if (msg === "BAD_TOKEN")
      return NextResponse.json({ ok: false, error: "رمز جهاز غير صالح" }, { status: 400 });
    return NextResponse.json({ ok: false, error: "خطأ في الخادم" }, { status: 500 });
  }
}

// PUT /api/user — تحديث الملف الشخصي (الاسم، الاسم السري، الصورة)
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const token = String(body?.token ?? "");
    const user = await db.user.findUnique({ where: { token } });
    if (!user)
      return NextResponse.json({ ok: false, error: "المستخدم غير موجود" }, { status: 404 });

    const data: { name?: string; secretName?: string; avatar?: string | null } = {};

    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (name.length < 2 || name.length > 40)
        return NextResponse.json(
          { ok: false, error: "الاسم يجب أن يكون بين حرفين و40 حرفاً" },
          { status: 400 },
        );
      data.name = name;
    }

    if (body.secretName !== undefined) {
      const sn = String(body.secretName).trim();
      if (sn.length > 0 && !/^[\w\u0600-\u06FF]{3,24}$/.test(sn))
        return NextResponse.json(
          {
            ok: false,
            error:
              "الاسم السري: من 3 إلى 24 حرفاً — أحرف وأرقام وشرطة سفلية فقط",
          },
          { status: 400 },
        );
      data.secretName = sn;
    }

    if (body.avatar !== undefined) {
      if (body.avatar === null || body.avatar === "") {
        data.avatar = null;
      } else {
        const av = String(body.avatar);
        if (!av.startsWith("data:image/"))
          return NextResponse.json(
            { ok: false, error: "صيغة الصورة غير مدعومة" },
            { status: 400 },
          );
        if (av.length > 800_000)
          return NextResponse.json(
            { ok: false, error: "حجم الصورة كبير جداً" },
            { status: 400 },
          );
        data.avatar = av;
      }
    }

    await db.user.update({ where: { id: user.id }, data });
    const state = await getFullState(user.id);
    return NextResponse.json({ ok: true, state });
  } catch {
    return NextResponse.json({ ok: false, error: "خطأ في الخادم" }, { status: 500 });
  }
}
