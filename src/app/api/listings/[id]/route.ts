import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const listing = await prisma.listing.findUnique({
      where: { id },
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            email: true,
            faculty: true,
            major: true,
            semester: true,
            whatsapp: true,
            isVerified: true,
            demoRole: true,
          },
        },
        campus: true,
        codPoint: true,
        images: {
          orderBy: { sortOrder: "asc" },
        },
      },
    });

    if (!listing) {
      return NextResponse.json(
        { message: "Listing barang tidak ditemukan." },
        { status: 404 }
      );
    }

    // Also get related listings with same course code or campus
    const relatedListings = await prisma.listing.findMany({
      where: {
        id: { not: listing.id },
        status: "AVAILABLE",
        OR: [
          { courseCode: listing.courseCode },
          { campusId: listing.campusId },
        ],
      },
      take: 4,
      orderBy: { createdAt: "desc" },
      include: {
        campus: true,
        codPoint: true,
        seller: true,
        images: { orderBy: { sortOrder: "asc" } },
      },
    });

    return NextResponse.json({ listing, relatedListings });
  } catch (error) {
    console.error("Get listing detail error:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan server saat mengambil detail barang." },
      { status: 500 }
    );
  }
}
