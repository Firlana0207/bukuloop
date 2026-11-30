import { NextResponse } from "next/server";

const VALID_PIN = process.env.ADMIN_PIN || "202607";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { pin } = body;

    if (!pin || pin !== VALID_PIN) {
      return NextResponse.json(
        { error: "PIN Admin tidak sesuai." },
        { status: 401 }
      );
    }

    const response = NextResponse.json({ success: true, message: "Autentikasi admin berhasil." }, { status: 200 });

    response.cookies.set({
      name: "bukuloop_admin_auth",
      value: "verified",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8, // 8 hours
      sameSite: "lax",
    });

    return response;
  } catch (error) {
    console.error("Error in admin login:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
