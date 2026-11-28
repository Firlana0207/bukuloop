import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { updateTransactionSchema } from "@/lib/validators";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return PATCH(request, { params });
}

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
    let body: any = {};
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      body = await request.json();
    } else if (
      contentType.includes("application/x-www-form-urlencoded") ||
      contentType.includes("multipart/form-data")
    ) {
      const formData = await request.formData();
      const rawAction = formData.get("action");
      let mappedAction = "ACCEPT";
      if (rawAction === "COMPLETE") mappedAction = "COMPLETE";
      else if (rawAction === "CANCEL") mappedAction = "CANCEL";
      else if (rawAction === "MARK_PAID") mappedAction = "MARK_PAID";
      else if (rawAction === "SCHEDULE" || rawAction === "ACCEPT") mappedAction = "ACCEPT";

      body = {
        action: mappedAction,
        cancelReason: formData.get("cancelReason") || "",
      };
    } else {
      try {
        body = await request.json();
      } catch {
        const formData = await request.formData();
        const rawAction = formData.get("action");
        let mappedAction = "ACCEPT";
        if (rawAction === "COMPLETE") mappedAction = "COMPLETE";
        else if (rawAction === "CANCEL") mappedAction = "CANCEL";
        else if (rawAction === "MARK_PAID") mappedAction = "MARK_PAID";
        else if (rawAction === "SCHEDULE" || rawAction === "ACCEPT") mappedAction = "ACCEPT";

        body = {
          action: mappedAction,
          cancelReason: formData.get("cancelReason") || "",
        };
      }
    }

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
        message: "Jadwal COD telah disepakati! Silakan bertemu sesuai lokasi & waktu.",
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

    if (action === "MARK_PAID") {
      if (!isBuyer && !isSeller) {
        return NextResponse.json(
          { message: "Tidak berwenang memperbarui status pembayaran." },
          { status: 403 }
        );
      }

      const nextPaymentStatus = isBuyer ? "PENDING_VERIFICATION" : "PAID";
      const [updated] = await prisma.$transaction([
        prisma.transaction.update({
          where: { id },
          data: {
            paymentStatus: nextPaymentStatus,
            ...(isSeller
              ? {
                  status: "COMPLETED",
                  completedAt: new Date(),
                }
              : {}),
          },
          include: { listing: true, codPoint: true, buyer: true, seller: true },
        }),
        ...(isSeller
          ? [
              prisma.listing.update({
                where: { id: transaction.listingId },
                data: { status: "SOLD" },
              }),
            ]
          : []),
      ]);

      return NextResponse.json({
        message: isBuyer
          ? "Status pembayaran ditandai sudah dibayar. Menunggu verifikasi penjual."
          : "Pembayaran telah diverifikasi dan transaksi berhasil diselesaikan!",
        transaction: updated,
      });
    }

    if (action === "COMPLETE") {
      if (!isBuyer && !isSeller) {
        return NextResponse.json(
          { message: "Hanya pembeli atau penjual yang dapat menyelesaikan transaksi." },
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
            paymentStatus: "PAID",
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
