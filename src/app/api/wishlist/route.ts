import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { createWishlistSchema } from "@/lib/validators";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const courseCode = searchParams.get("courseCode")?.trim().toUpperCase();
    const campusId = searchParams.get("campusId")?.trim();
    const q = searchParams.get("q")?.trim();
    const status = searchParams.get("status")?.trim() || "OPEN";

    const where: any = {};
    if (status !== "ALL") {
      where.status = status;
    }
    if (campusId) {
      where.campusId = campusId;
    }
    if (courseCode) {
      where.courseCode = { contains: courseCode };
    }
    if (q) {
      where.OR = [
        { title: { contains: q } },
        { courseCode: { contains: q } },
        { courseName: { contains: q } },
      ];
    }

    const wishlistRequests = await prisma.wishlistRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        requester: {
          select: {
            id: true,
            name: true,
            faculty: true,
            major: true,
            semester: true,
            isVerified: true,
          },
        },
        campus: true,
        offers: {
          include: {
            listing: {
              include: {
                images: { orderBy: { sortOrder: "asc" } },
              },
            },
            seller: {
              select: {
                id: true,
                name: true,
                faculty: true,
                major: true,
                isVerified: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    return NextResponse.json({ wishlistRequests });
  } catch (error) {
    console.error("Get wishlist error:", error);
    return NextResponse.json(
      { message: "Gagal mengambil daftar wishlist barang dicari." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { message: "Kamu harus login untuk memposting kebutuhan barang." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const result = createWishlistSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: "Data wishlist tidak valid", errors: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const {
      title,
      courseCode,
      courseName,
      semester,
      maxBudget,
      campusId,
      preferredCodArea,
      notes,
    } = result.data;

    const newRequest = await prisma.wishlistRequest.create({
      data: {
        title,
        courseCode,
        courseName,
        semester,
        maxBudget,
        campusId,
        preferredCodArea,
        notes: notes || null,
        requesterId: user.id,
        status: "OPEN",
      },
      include: {
        requester: true,
        campus: true,
        offers: true,
      },
    });

    return NextResponse.json(
      { message: "Postingan barang dicari berhasil diterbitkan!", wishlistRequest: newRequest },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create wishlist error:", error);
    return NextResponse.json(
      { 
        message: "Terjadi kesalahan server saat memposting wishlist.",
        error: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
