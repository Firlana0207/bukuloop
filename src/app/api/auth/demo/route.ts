import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { role } = (await request.json()) as { role?: "BUYER" | "SELLER" };

    const demoRole = role === "SELLER" ? "SELLER" : "BUYER";

    const user = await prisma.user.findFirst({
      where: { demoRole },
      include: { campus: true },
    });

    if (!user) {
      return NextResponse.json(
        { message: `Akun demo ${demoRole} tidak ditemukan.` },
        { status: 404 }
      );
    }

    await setSessionCookie(user.id);

    return NextResponse.json({
      message: `Masuk sebagai Akun Demo ${demoRole === "BUYER" ? "Pembeli (Nadia)" : "Penjual (Bagas)"}`,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        faculty: user.faculty,
        major: user.major,
        semester: user.semester,
        isVerified: user.isVerified,
        demoRole: user.demoRole,
        campus: {
          id: user.campus.id,
          name: user.campus.name,
          shortName: user.campus.shortName,
        },
      },
    });
  } catch (error) {
    console.error("Demo login error:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan server saat masuk akun demo." },
      { status: 500 }
    );
  }
}
