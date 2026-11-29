import React, { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser, normalizeWhatsApp } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SafeImage } from "@/components/SafeImage";
import { formatRupiah } from "@/lib/constants";
import { MapPin, CheckCircle2, ArrowLeft, MessageCircle, Mail, Calendar, Clock, Banknote, QrCode, AlertTriangle } from "lucide-react";
import { TransactionActions } from "@/components/TransactionActions";

interface TransactionDetailPageProps {
  params: Promise<{ id: string }>;
}

async function TransactionDetailContent({ params }: TransactionDetailPageProps) {
  const { id } = await params;
  const user = await getSessionUser();

  if (!user) {
    notFound();
  }

  const transaction = await prisma.transaction.findUnique({
    where: { id },
    include: {
      listing: {
        include: {
          images: { orderBy: { sortOrder: "asc" } },
        },
      },
      buyer: {
        select: { id: true, name: true, email: true, faculty: true, major: true, whatsapp: true, isVerified: true },
      },
      seller: {
        select: { id: true, name: true, email: true, faculty: true, major: true, whatsapp: true, isVerified: true },
      },
      codPoint: true,
    },
  });

  if (!transaction) {
    notFound();
  }

  const isBuyer = transaction.buyerId === user.id;
  const isSeller = transaction.sellerId === user.id;

  if (!isBuyer && !isSeller) {
    notFound();
  }

  const otherUser = isBuyer ? transaction.seller : transaction.buyer;
  const frontImage =
    transaction.listing.images.find((img) => img.angle === "FRONT")?.url ||
    transaction.listing.images[0]?.url ||
    "";

  const normWa = normalizeWhatsApp(otherUser.whatsapp);

  const formattedSchedule = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(transaction.scheduledAt));

  const codLocationName = transaction.codPoint.name;

  const pesanTemplate = isBuyer
    ? `Halo ${otherUser.name}, saya ${user.name} pembeli '${transaction.listing.title}' di BukuLoop. Saya mengajukan jadwal COD pada ${formattedSchedule} WIB di ${codLocationName}. Mohon konfirmasinya ya.`
    : `Halo ${otherUser.name}, saya ${user.name} penjual '${transaction.listing.title}' di BukuLoop. Terkait transaksi COD untuk '${transaction.listing.title}' di ${codLocationName} pada ${formattedSchedule} WIB, apakah jadwalnya sudah sesuai?`;

  const waHref = normWa
    ? `https://wa.me/${normWa}?text=${encodeURIComponent(pesanTemplate)}`
    : null;

  const paymentMethodLabel = transaction.paymentMethod === "QRIS" ? "QRIS Peer-to-Peer" : "Tunai saat COD";

  const paymentStatusConfig =
    transaction.paymentStatus === "PAID"
      ? { label: "Sudah Bayar", badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200" }
      : transaction.paymentStatus === "PENDING_VERIFICATION"
      ? { label: "Menunggu Verifikasi Penjual", badgeClass: "bg-blue-100 text-blue-900 border-blue-200" }
      : { label: "Menunggu Pembayaran", badgeClass: "bg-amber-100 text-amber-900 border-amber-200" };

  const showQrisScan =
    isBuyer &&
    transaction.paymentMethod === "QRIS" &&
    transaction.status === "SCHEDULED" &&
    transaction.listing.qrisImage;

  const showSellerQrisInfo =
    isSeller &&
    transaction.paymentMethod === "QRIS" &&
    transaction.status === "SCHEDULED";

  return (
    <div className="space-y-6 w-full">
      <div>
        <Link
          href="/transactions"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-500 hover:text-emerald-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Daftar Transaksi
        </Link>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-sm space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-stone-100 overflow-hidden shrink-0 border border-stone-200">
              <SafeImage
                src={frontImage}
                alt={transaction.listing.title}
                courseCode={transaction.listing.courseCode}
                title={transaction.listing.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-bold text-stone-400 font-mono">
                ID Transaksi: #{transaction.id}
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-stone-900">
                {transaction.listing.title}
              </h1>
              <p className="text-xs text-stone-500">
                Kode MK: <strong className="text-stone-900 font-mono">{transaction.listing.courseCode}</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:items-end gap-2 shrink-0">
            <span
              className={`inline-block px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider ${
                transaction.status === "COMPLETED"
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                  : transaction.status === "SCHEDULED"
                  ? "bg-amber-100 text-amber-900 border border-amber-200"
                  : transaction.status === "PENDING_CONFIRMATION"
                  ? "bg-blue-100 text-blue-900 border border-blue-200"
                  : "bg-red-100 text-red-800 border border-red-200"
              }`}
            >
              Status: {transaction.status}
            </span>

            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-stone-100 text-stone-700 border border-stone-200 flex items-center gap-1">
                {transaction.paymentMethod === "QRIS" ? <QrCode className="w-3 h-3 text-emerald-600" /> : <Banknote className="w-3 h-3 text-emerald-600" />}
                {paymentMethodLabel}
              </span>
              <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${paymentStatusConfig.badgeClass}`}>
                {paymentStatusConfig.label}
              </span>
            </div>
          </div>
        </div>

        {/* QRIS Scan Box only for Buyer if QRIS method and SCHEDULED */}
        {showQrisScan && (
          <div className="bg-emerald-50 rounded-3xl p-6 border border-emerald-300 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-emerald-900 font-black text-sm">
              <QrCode className="w-5 h-5 text-emerald-600" />
              Scan QRIS Peer-to-Peer Penjual ({transaction.seller.name})
            </div>
            <p className="text-xs text-stone-600">
              Nominal pasti yang harus dibayar sesuai total transaksi: <strong className="text-stone-900">{formatRupiah(transaction.totalAmount)}</strong>
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-6 bg-white p-4 rounded-2xl border border-emerald-200">
              <div className="w-48 h-48 rounded-2xl bg-stone-50 border border-stone-200 overflow-hidden shrink-0 shadow-xs p-2">
                <img
                  src={transaction.listing.qrisImage || ""}
                  alt="QRIS Penjual"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="space-y-2 text-xs text-stone-700 flex-1">
                <p className="font-bold text-stone-900 text-sm">Instruksi Pembayaran QRIS:</p>
                <ul className="list-disc pl-4 space-y-1 text-stone-600">
                  <li>Lakukan scan QRIS di atas hanya <strong>setelah bertemu penjual</strong> dan mengecek fisik barang di titik COD kampus.</li>
                  <li>Transfer sesuai nominal total: <strong className="text-emerald-700 font-black">{formatRupiah(transaction.totalAmount)}</strong>.</li>
                  <li>Setelah transfer berhasil, pembeli menekan tombol <strong>&quot;Saya Sudah Transfer&quot;</strong> di bawah agar penjual dapat memverifikasi mutasi.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Seller QRIS Payment Status Info Box (no QRIS image shown to Seller) */}
        {showSellerQrisInfo && (
          transaction.paymentStatus === "PENDING_VERIFICATION" ? (
            <div className="bg-amber-50 rounded-3xl p-5 border border-amber-300 shadow-sm flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <p className="font-black text-amber-900 text-sm">
                  Verifikasi Pembayaran QRIS Diperlukan
                </p>
                <p className="text-amber-900 leading-relaxed">
                  Pembeli ({transaction.buyer.name}) telah menandai sudah transfer via QRIS. Pastikan dana sebesar{" "}
                  <strong className="font-black">{formatRupiah(transaction.totalAmount)}</strong> sudah masuk ke rekening/e-wallet Anda sebelum menekan tombol konfirmasi di bawah.
                </p>
              </div>
            </div>
          ) : transaction.paymentStatus === "UNPAID" ? (
            <div className="bg-blue-50 rounded-3xl p-5 border border-blue-200 shadow-sm flex items-start gap-3">
              <QrCode className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <p className="font-black text-blue-900 text-sm">
                  Pembayaran QRIS Peer-to-Peer
                </p>
                <p className="text-blue-900 leading-relaxed">
                  Pembeli ({transaction.buyer.name}) memilih pembayaran via QRIS. Kode QRIS Anda sudah ditampilkan di halaman pembeli — tunggu pembeli melakukan transfer sebesar{" "}
                  <strong className="font-black">{formatRupiah(transaction.totalAmount)}</strong> saat bertemu di titik COD.
                </p>
              </div>
            </div>
          ) : null
        )}

        <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-stone-700">
            Alur Transaksi Titik COD Kampus (Fee Flat Rp3.000)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div
              className={`p-3 rounded-xl border ${
                transaction.status === "PENDING_CONFIRMATION"
                  ? "bg-blue-50 border-blue-300 font-bold text-blue-900"
                  : "bg-white border-stone-200 text-stone-500"
              }`}
            >
              1. PENDING_CONFIRMATION
              <p className="text-[11px] font-normal mt-0.5">Menunggu konfirmasi waktu & jadwal dari penjual & pembeli.</p>
            </div>

            <div
              className={`p-3 rounded-xl border ${
                transaction.status === "SCHEDULED"
                  ? "bg-amber-50 border-amber-300 font-bold text-amber-900"
                  : "bg-white border-stone-200 text-stone-500"
              }`}
            >
              2. SCHEDULED
              <p className="text-[11px] font-normal mt-0.5">Jadwal & titik COD disetujui. Bertemu di kampus.</p>
            </div>

            <div
              className={`p-3 rounded-xl border ${
                transaction.status === "COMPLETED"
                  ? "bg-emerald-50 border-emerald-300 font-bold text-emerald-900"
                  : "bg-white border-stone-200 text-stone-500"
              }`}
            >
              3. COMPLETED
              <p className="text-[11px] font-normal mt-0.5">Barang diserahterimakan dan transaksi sukses!</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="text-xs font-extrabold text-stone-500 uppercase tracking-wider">
              Rincian Pembayaran & Harga
            </h4>

            <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-600">Harga Barang Preloved:</span>
                <span className="font-bold text-stone-900">{formatRupiah(transaction.itemPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600">Biaya Platform COD:</span>
                <span className="font-bold text-emerald-700">{formatRupiah(transaction.platformFee)} (Flat)</span>
              </div>
              <div className="pt-2 border-t border-stone-200 flex justify-between text-sm">
                <span className="font-extrabold text-stone-900">Total Transaksi:</span>
                <span className="font-black text-emerald-700">{formatRupiah(transaction.totalAmount)}</span>
              </div>
            </div>

            <div className="bg-emerald-50/60 rounded-2xl p-4 border border-emerald-200 space-y-3 text-xs">
              <div className="flex items-center gap-2 font-bold text-emerald-900">
                <MapPin className="w-4 h-4 text-emerald-600" />
                Lokasi Titik COD Kampus
              </div>
              <div>
                <p className="font-bold text-stone-900 text-sm">
                  {codLocationName}
                </p>
                {transaction.codPoint.area && (
                  <p className="text-stone-600 mt-0.5">Area: {transaction.codPoint.area}</p>
                )}
              </div>

              <div className="pt-2.5 border-t border-emerald-200/80 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-emerald-900">
                  <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                  Hari & Jam Ketemuan (WIB):
                </div>
                <p className="font-black text-stone-900 text-xs">
                  {formattedSchedule} WIB
                </p>
                {transaction.meetingNotes && (
                  <p className="text-stone-600 text-[11px] italic mt-1">
                    Catatan: &ldquo;{transaction.meetingNotes}&rdquo;
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-extrabold text-stone-500 uppercase tracking-wider">
              Informasi Lawan Transaksi
            </h4>

            <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm">
                  {otherUser.name.charAt(0)}
                </div>
                <div>
                  <p className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                    {otherUser.name}
                    {otherUser.isVerified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 fill-emerald-100" />}
                  </p>
                  <p className="text-[11px] text-stone-500">
                    {otherUser.faculty} • {otherUser.email}
                  </p>
                  {otherUser.whatsapp && (
                    <p className="text-[11px] font-mono text-emerald-700 font-bold mt-0.5">
                      WA: {otherUser.whatsapp}
                    </p>
                  )}
                </div>
              </div>

              {waHref ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 text-center"
                >
                  <MessageCircle className="w-4 h-4 fill-white text-emerald-600" />
                  Chat via WhatsApp
                </a>
              ) : (
                <div className="space-y-1.5 pt-1">
                  <p className="text-[11px] text-stone-500 italic">
                    Nomor WhatsApp belum ditambahkan oleh pengguna ini.
                  </p>
                  <a
                    href={`mailto:${otherUser.email}?subject=Konfirmasi%20COD%20BukuLoop%20-%20${encodeURIComponent(transaction.listing.title)}`}
                    className="w-full py-2 px-4 bg-stone-200 hover:bg-stone-300 text-stone-800 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 text-center"
                  >
                    <Mail className="w-4 h-4" />
                    Kirim Email
                  </a>
                </div>
              )}

              <div className="pt-2 border-t border-stone-200 text-[11px] text-stone-600">
                Peranmu dalam transaksi ini: <strong className="text-stone-900">{isBuyer ? "👑 Pembeli" : "📦 Penjual"}</strong>
              </div>
            </div>

            <TransactionActions
              transactionId={transaction.id}
              status={transaction.status}
              paymentMethod={transaction.paymentMethod}
              paymentStatus={transaction.paymentStatus}
              isBuyer={isBuyer}
              isSeller={isSeller}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TransactionDetailPage({ params }: TransactionDetailPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-8 w-full">
        <Suspense fallback={<div className="py-20 text-center text-stone-500">Memuat rincian transaksi...</div>}>
          <TransactionDetailContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
