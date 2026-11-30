import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { path, visitorId } = body;

    if (!path || !visitorId) {
      return NextResponse.json({ error: "Missing path or visitorId" }, { status: 400 });
    }

    // Abaikan pencatatan jika path diawali /admin atau /api
    if (path.startsWith("/admin") || path.startsWith("/api")) {
      return NextResponse.json({ success: true, ignored: true }, { status: 200 });
    }

    await prisma.pageView.create({
      data: {
        path,
        visitorId,
      },
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Error tracking page view:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
