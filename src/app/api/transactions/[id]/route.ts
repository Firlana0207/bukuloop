import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { updateTransactionSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { message: "Kamu harus login untuk memperbarui status transaksi." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const result = updateTransactionSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: "Aksi transaksi tidak valid", errors: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { action, cancelReason } = result.data;

    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: { listing: true },
    });

    if (!transaction) {
      return NextResponse.json(
        { message: "Transaksi tidak ditemukan." },
        { status: 404 }
      );
    }

    const isBuyer = transaction.buyerId === user.id;
    const isSeller = transaction.sellerId === user.id;

    if (!isBuyer && !isSeller) {
      return NextResponse.json(
        { message: "Kamu tidak berwenang mengubah transaksi ini." },
        { status: 403 }
      );
    }

    // Process action rules
    if (action === "ACCEPT") {
      if (!isSeller) {
        return NextResponse.json(
          { message: "Hanya penjual yang dapat menyetujui jadwal COD." },
          { status: 403 }
        );
      }
      if (transaction.status !== "PENDING_CONFIRMATION") {
        return NextResponse.json(
          { message: "Transaksi ini tidak dalam status menunggu konfirmasi." },
          { status: 400 }
        );
      }

      const updated = await prisma.transaction.update({
        where: { id },
        data: { status: "SCHEDULED" },
        include: { listing: true, codPoint: true, buyer: true, seller: true },
      });

      return NextResponse.json({
        message: "Jadwal COD telah kamu disepakati! Silakan bertemu sesuai lokasi & waktu.",
        transaction: updated,
      });
    }

    if (action === "REJECT" || action === "CANCEL") {
      if (transaction.status === "COMPLETED") {
        return NextResponse.json(
          { message: "Transaksi yang sudah selesai tidak dapat dibatalkan." },
          { status: 400 }
        );
      }

      // Restore listing to AVAILABLE
      const [updated] = await prisma.$transaction([
        prisma.transaction.update({
          where: { id },
          data: {
            status: "CANCELLED",
            cancelReason: cancelReason || `Dibatalkan oleh ${isSeller ? "penjual" : "pembeli"}`,
          },
          include: { listing: true, codPoint: true, buyer: true, seller: true },
        }),
        prisma.listing.update({
          where: { id: transaction.listingId },
          data: { status: "AVAILABLE" },
        }),
      ]);

      return NextResponse.json({
        message: "Transaksi berhasil dibatalkan. Barang telah kembali tersedia di katalog.",
        transaction: updated,
      });
    }

    if (action === "COMPLETE") {
      if (!isBuyer) {
        return NextResponse.json(
          { message: "Hanya pembeli yang dapat mengonfirmasi serah terima barang." },
          { status: 403 }
        );
      }

      if (transaction.status !== "SCHEDULED" && transaction.status !== "PENDING_CONFIRMATION") {
        return NextResponse.json(
          { message: "Transaksi tidak dapat diselesaikan pada status saat ini." },
          { status: 400 }
        );
      }

      const [updated] = await prisma.$transaction([
        prisma.transaction.update({
          where: { id },
          data: {
            status: "COMPLETED",
            completedAt: new Date(),
          },
          include: { listing: true, codPoint: true, buyer: true, seller: true },
        }),
        prisma.listing.update({
          where: { id: transaction.listingId },
          data: { status: "SOLD" },
        }),
      ]);

      return NextResponse.json({
        message: "Selamat! Transaksi COD berhasil diselesaikan.",
        transaction: updated,
      });
    }

    return NextResponse.json(
      { message: "Aksi transaksi tidak dikenali." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Update transaction status error:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan server saat memperbarui transaksi." },
      { status: 500 }
    );
  }
}
