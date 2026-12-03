import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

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

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { message: "Kamu harus login untuk menghapus listing." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const listing = await prisma.listing.findUnique({
      where: { id },
      select: { sellerId: true },
    });

    if (!listing) {
      return NextResponse.json(
        { message: "Listing barang tidak ditemukan." },
        { status: 404 }
      );
    }

    if (listing.sellerId !== user.id) {
      return NextResponse.json(
        { message: "Kamu tidak berwenang menghapus listing milik orang lain." },
        { status: 403 }
      );
    }

    // Delete listing and related records in transaction
    await prisma.$transaction([
      prisma.transaction.deleteMany({ where: { listingId: id } }),
      prisma.wishlistOffer.deleteMany({ where: { listingId: id } }),
      prisma.listingImage.deleteMany({ where: { listingId: id } }),
      prisma.listing.delete({ where: { id } }),
    ]);

    return NextResponse.json({ message: "Listing berhasil dihapus." });
  } catch (error) {
    console.error("Delete listing error:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan server saat menghapus listing." },
      { status: 500 }
    );
  }
}
