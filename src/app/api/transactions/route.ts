import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { createTransactionSchema } from "@/lib/validators";

export async function GET(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const transactions = await prisma.transaction.findMany({
      where: {
        OR: [{ buyerId: user.id }, { sellerId: user.id }],
      },
      orderBy: { createdAt: "desc" },
      include: {
        listing: {
          include: {
            images: { orderBy: { sortOrder: "asc" } },
          },
        },
        buyer: {
          select: { id: true, name: true, faculty: true, major: true, isVerified: true },
        },
        seller: {
          select: { id: true, name: true, faculty: true, major: true, isVerified: true },
        },
        codPoint: true,
      },
    });

    return NextResponse.json({ transactions });
  } catch (error) {
    console.error("Get transactions error:", error);
    return NextResponse.json({ message: "Gagal mengambil data transaksi." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ message: "Kamu harus login untuk menjadwalkan COD." }, { status: 401 });
    }

    const body = await request.json();
    const result = createTransactionSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: "Data transaksi tidak valid", errors: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { listingId, codPointId, scheduledAt, meetingNotes } = result.data;

    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
    });

    if (!listing) {
      return NextResponse.json({ message: "Listing barang tidak ditemukan." }, { status: 404 });
    }

    if (listing.sellerId === user.id) {
      return NextResponse.json({ message: "Kamu tidak bisa membeli barang milikmu sendiri." }, { status: 400 });
    }

    if (listing.status !== "AVAILABLE") {
      return NextResponse.json({ message: "Barang ini sudah terjual atau sedang dalam proses COD." }, { status: 400 });
    }

    const platformFee = 3000;
    const totalAmount = listing.price + platformFee;

    const transaction = await prisma.transaction.create({
      data: {
        listingId,
        buyerId: user.id,
        sellerId: listing.sellerId,
        codPointId,
        scheduledAt: new Date(scheduledAt),
        meetingNotes: meetingNotes || null,
        itemPrice: listing.price,
        platformFee,
        totalAmount,
        status: "PENDING_CONFIRMATION",
      },
      include: {
        listing: true,
        buyer: true,
        seller: true,
        codPoint: true,
      },
    });

    await prisma.listing.update({
      where: { id: listingId },
      data: { status: "RESERVED" },
    });

    return NextResponse.json(
      { message: "Jadwal COD berhasil diajukan! Menunggu konfirmasi penjual.", transaction },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create transaction error:", error);
    return NextResponse.json({ message: "Terjadi kesalahan server saat menjadwalkan COD." }, { status: 500 });
  }
}
