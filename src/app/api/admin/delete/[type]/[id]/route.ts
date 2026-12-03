import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

async function verifyAdminAuth() {
  const cookieStore = await cookies();
  const adminCookie = cookieStore.get("bukuloop_admin_auth");
  return adminCookie?.value === "verified";
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; type: string }> }
) {
  try {
    const isAdmin = await verifyAdminAuth();
    if (!isAdmin) {
      return NextResponse.json(
        { message: "Akses ditolak. Anda harus login sebagai Admin." },
        { status: 401 }
      );
    }

    const { id, type } = await params;

    if (type === "listing") {
      // Delete listing and related records (images, transactions referencing it, wishlist offers)
      await prisma.$transaction([
        prisma.transaction.deleteMany({ where: { listingId: id } }),
        prisma.wishlistOffer.deleteMany({ where: { listingId: id } }),
        prisma.listingImage.deleteMany({ where: { listingId: id } }),
        prisma.listing.delete({ where: { id } }),
      ]);
      return NextResponse.json({ message: "Listing berhasil dihapus." });
    }

    if (type === "transaction") {
      await prisma.transaction.delete({ where: { id } });
      return NextResponse.json({ message: "Transaksi berhasil dihapus." });
    }

    if (type === "package-inquiry") {
      await prisma.packageInquiry.delete({ where: { id } });
      return NextResponse.json({ message: "Pengajuan paket berhasil dihapus." });
    }

    if (type === "wishlist-request") {
      await prisma.$transaction([
        prisma.wishlistOffer.deleteMany({ where: { wishlistRequestId: id } }),
        prisma.wishlistRequest.delete({ where: { id } }),
      ]);
      return NextResponse.json({ message: "Request barang dicari berhasil dihapus." });
    }

    return NextResponse.json(
      { message: "Tipe data tidak valid untuk dihapus." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Admin delete error:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan server saat menghapus data." },
      { status: 500 }
    );
  }
}
