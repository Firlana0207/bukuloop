import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const campuses = await prisma.campus.findMany({
      orderBy: { name: "asc" },
      include: {
        codPoints: {
          where: { isActive: true },
          orderBy: { name: "asc" },
        },
      },
    });

    return NextResponse.json({ campuses });
  } catch (error) {
    console.error("Fetch campuses error:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data kampus" },
      { status: 500 }
    );
  }
}
