import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { createWishlistOfferSchema } from "@/lib/validators";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { message: "Kamu harus login untuk menawarkan barang." },
        { status: 401 }
      );
    }

    const { id: wishlistRequestId } = await params;
    const body = await request.json();
    const result = createWishlistOfferSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: "Penawaran tidak valid", errors: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { listingId, offeredPrice, message } = result.data;

    const wishlistRequest = await prisma.wishlistRequest.findUnique({
      where: { id: wishlistRequestId },
    });

    if (!wishlistRequest) {
      return NextResponse.json(
        { message: "Permintaan wishlist tidak ditemukan." },
        { status: 404 }
      );
    }

    if (wishlistRequest.requesterId === user.id) {
      return NextResponse.json(
        { message: "Kamu tidak bisa menawarkan barang pada postingan wishlist milikmu sendiri." },
        { status: 400 }
      );
    }

    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
    });

    if (!listing) {
      return NextResponse.json(
        { message: "Listing barang milikmu tidak ditemukan." },
        { status: 404 }
      );
    }

    if (listing.sellerId !== user.id) {
      return NextResponse.json(
        { message: "Kamu hanya bisa menawarkan barang milikmu sendiri." },
        { status: 403 }
      );
    }

    const existingOffer = await prisma.wishlistOffer.findUnique({
      where: {
        wishlistRequestId_listingId: {
          wishlistRequestId,
          listingId,
        },
      },
    });

    if (existingOffer) {
      return NextResponse.json(
        { message: "Kamu sudah mengirimkan penawaran dengan barang ini untuk postingan wishlist tersebut." },
        { status: 400 }
      );
    }

    const offer = await prisma.wishlistOffer.create({
      data: {
        wishlistRequestId,
        listingId,
        sellerId: user.id,
        offeredPrice,
        message,
        status: "PENDING",
      },
      include: {
        listing: {
          include: {
            images: true,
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
    });

    return NextResponse.json(
      { message: "Penawaran barangmu berhasil dikirimkan ke mahasiswa pembuat wishlist!", offer },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create wishlist offer error:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan server saat menuturkan penawaran barang." },
      { status: 500 }
    );
  }
}
