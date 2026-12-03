"use client";

import React, { useState, useTransition, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { SafeImage } from "@/components/SafeImage";
import {
  formatRupiah,
  calcSavingsPercent,
  getConditionMeta,
  getCategoryLabel,
} from "@/lib/constants";
import {
  MapPin,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  AlertCircle,
  Loader2,
  Calendar,
  Clock,
  Banknote,
  QrCode,
  Maximize2,
  X,
  ChevronLeft,
  Trash2,
} from "lucide-react";

interface ListingDetailClientProps {
  listing: any;
  currentUser: any;
}

export function ListingDetailClient({ listing, currentUser }: ListingDetailClientProps) {
  const router = useRouter();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form states for COD checkout
  const [selectedCodPointId, setSelectedCodPointId] = useState<string>(listing.codPointId || "");
  const [paymentMethod, setPaymentMethod] = useState<string>("CASH");
  const [scheduledDate, setScheduledDate] = useState<string>(
    new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );
  const [scheduledTime, setScheduledTime] = useState<string>("14:00");
  const [meetingNotes, setMeetingNotes] = useState<string>("");

  const images = listing.images && listing.images.length > 0 ? listing.images : [
    { id: "1", url: "", angle: "FRONT" },
    { id: "2", url: "", angle: "BACK_SPINE" },
    { id: "3", url: "", angle: "INSIDE_PAGES" }
  ];

  const currentImage = images[selectedImageIndex] || images[0];
  const currentAngle = currentImage?.angle || "FRONT";
  const isCalculatorOrLab = listing.category === "ELECTRONICS" || listing.category === "LAB_GEAR";

  const savingsPct = calcSavingsPercent(listing.price, listing.originalPrice);
  const conditionMeta = getConditionMeta(listing.condition);
  const isOwner = currentUser?.id === listing.sellerId;
  const isAvailable = listing.status === "AVAILABLE";

  const campusCodPoints = listing.campus?.codPoints || [listing.codPoint];
  const hasQris = Boolean(listing.qrisImage);

  // Handle ESC key for Lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsLightboxOpen(false);
        setIsDeleteModalOpen(false);
      } else if (e.key === "ArrowRight" && isLightboxOpen) {
        setSelectedImageIndex((prev) => (prev + 1) % images.length);
      } else if (e.key === "ArrowLeft" && isLightboxOpen) {
        setSelectedImageIndex((prev) => (prev - 1 + images.length) % images.length);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLightboxOpen, images.length]);

  const getAngleLabel = (angle: string) => {
    if (angle === "FRONT") return isCalculatorOrLab ? "Tampak Depan" : "Sampul Depan";
    if (angle === "BACK_SPINE") return isCalculatorOrLab ? "Tampak Belakang" : "Belakang & Punggung";
    return isCalculatorOrLab ? "Detail Kondisi" : "Halaman Dalam";
  };

  const handleDeleteListing = async () => {
    setIsDeleting(true);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/listings/${listing.id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Gagal menghapus listing.");
      }

      startTransition(() => {
        router.push("/catalog");
        router.refresh();
      });
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Terjadi kesalahan saat menghapus listing.");
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
    }
  };

  const handleCheckout = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    try {
      const combinedDateTime = new Date(`${scheduledDate}T${scheduledTime}:00`);
      if (isNaN(combinedDateTime.getTime())) {
        setErrorMessage("Format tanggal & jam ketemuan COD tidak valid.");
        return;
      }

      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          listingId: listing.id,
          codPointId: selectedCodPointId || listing.codPointId,
          scheduledAt: combinedDateTime.toISOString(),
          paymentMethod,
          meetingNotes: meetingNotes.trim() || "Jadwal temu COD kampus.",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.message || "Terjadi kesalahan saat menjadwalkan COD.");
        return;
      }

      startTransition(() => {
        router.push(`/transactions/${data.transaction.id}`);
        router.refresh();
      });
    } catch (err: any) {
      console.error(err);
      setErrorMessage("Gagal terhubung ke server. Periksa koneksi internet Anda.");
    }
  };

  return (
    <div className="space-y-8 w-full">
      <div>
        <Link
          href="/catalog"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-500 hover:text-emerald-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Katalog Mata Kuliah
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          {/* FOTO UTAMA DENGAN OBJECT-CONTAIN DAN KLIK LIGHTBOX */}
          <div
            onClick={() => setIsLightboxOpen(true)}
            className="relative h-[380px] sm:h-[440px] rounded-3xl bg-slate-100 border border-stone-200 overflow-hidden shadow-sm cursor-zoom-in group flex items-center justify-center p-4"
          >
            <div className="w-full h-full flex items-center justify-center">
              <SafeImage
                src={currentImage?.url}
                alt={listing.title}
                courseCode={listing.courseCode}
                title={listing.title}
                category={listing.category}
                angle={currentAngle}
                className="w-full h-full object-contain max-h-full transition-transform duration-300 group-hover:scale-105"
              />
            </div>

            {listing.isHighlighted && (
              <div className="absolute top-4 left-4 z-10 pointer-events-none">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-extrabold bg-amber-500 text-white shadow-md">
                  <Sparkles className="w-3.5 h-3.5 fill-white" />
                  Listing Unggulan Kampus
                </span>
              </div>
            )}
            {savingsPct > 0 && (
              <div className="absolute top-4 right-4 z-10 pointer-events-none">
                <span className="px-3 py-1 rounded-full text-sm font-black bg-emerald-600 text-white shadow-md">
                  Hemat {savingsPct}%
                </span>
              </div>
            )}

            {/* BADGE KLIK UNTUK PERBERSAR */}
            <div className="absolute bottom-4 right-4 z-10 bg-slate-900/80 backdrop-blur-md text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md opacity-90 group-hover:opacity-100 transition-opacity">
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Klik untuk perbesar</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-extrabold text-stone-500 uppercase tracking-wider mb-2">
              3 Sudut Pandang Foto Fisik Asli (Klik untuk Ganti Tampilan):
            </h4>
            <div className="grid grid-cols-3 gap-3">
              {images.map((img: any, idx: number) => {
                const angleText = getAngleLabel(img.angle);

                return (
                  <button
                    type="button"
                    key={img.id || idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`rounded-2xl border bg-white p-2 space-y-1 shadow-xs text-left transition-all ${
                      selectedImageIndex === idx
                        ? "border-emerald-600 ring-2 ring-emerald-500/20 bg-emerald-50/20"
                        : "border-stone-200 hover:border-stone-400"
                    }`}
                  >
                    <div className="aspect-[4/3] rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center p-1">
                      <SafeImage
                        src={img.url}
                        alt={angleText}
                        courseCode={listing.courseCode}
                        title={listing.title}
                        category={listing.category}
                        angle={img.angle}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span className="text-[11px] font-bold text-stone-800 block text-center truncate pt-0.5">
                      {angleText}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-xl text-xs font-black bg-stone-900 text-emerald-400 font-mono tracking-wider">
                MK: {listing.courseCode}
              </span>
              <span className="text-xs font-semibold text-stone-500">
                {getCategoryLabel(listing.category)} • Semester {listing.semester}
              </span>
            </div>

            <div>
              <h1 className="text-xl sm:text-2xl font-black text-stone-900 leading-snug mb-1">
                {listing.title}
              </h1>
              <p className="text-xs font-medium text-emerald-700">
                {listing.courseName}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-lg border text-xs font-extrabold ${conditionMeta.badgeClass}`}>
                Kondisi: {conditionMeta.label}
              </span>
              <span className="text-xs text-stone-500">({conditionMeta.description})</span>
            </div>

            {listing.description && (
              <p className="text-xs text-stone-600 bg-stone-50 p-3 rounded-xl border border-stone-200">
                <strong>Catatan Penjual:</strong> {listing.description}
              </p>
            )}

            <div className="pt-4 border-t border-stone-100">
              <div className="flex items-baseline justify-between">
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-emerald-700">
                    {formatRupiah(listing.price)}
                  </div>
                  {listing.originalPrice > listing.price && (
                    <div className="text-xs text-stone-400 line-through mt-0.5">
                      Harga Baru Pasaran ~{formatRupiah(listing.originalPrice)}
                    </div>
                  )}
                </div>

                <span className="text-xs font-bold text-stone-600 bg-stone-100 px-3 py-1.5 rounded-xl">
                  +Rp3.000 Platform COD
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-stone-50 border border-stone-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm border border-emerald-300">
                  {listing.seller.name.charAt(0)}
                </div>
                <div>
                  <p className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                    {listing.seller.name}
                    {listing.seller.isVerified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 fill-emerald-100" />}
                  </p>
                  <p className="text-[11px] text-stone-500">
                    {listing.seller.faculty} • Sem {listing.seller.semester}
                  </p>
                </div>
              </div>
              <VerifiedBadge campusShortName={listing.campus.shortName} size="sm" showLabel={false} />
            </div>

            {errorMessage && (
              <div className="p-3.5 bg-red-50 text-red-800 text-xs rounded-xl border border-red-200 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
                <div className="flex-1 font-medium">{errorMessage}</div>
              </div>
            )}

            <div className="pt-2">
              {isOwner ? (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-3">
                  <div className="text-amber-900 text-xs font-bold text-center">
                    Ini adalah listing barang preloved milikmu sendiri.
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsDeleteModalOpen(true)}
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition text-xs shadow-sm"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Hapus Barang</span>
                  </button>
                </div>
              ) : !isAvailable ? (
                <div className="p-4 rounded-2xl bg-stone-100 text-stone-700 text-xs font-bold text-center border border-stone-200 uppercase tracking-wider">
                  Barang Telah Terjual / Proses COD
                </div>
              ) : currentUser ? (
                <form onSubmit={handleCheckout} className="space-y-4">
                  <div className="space-y-3 bg-emerald-50/50 p-4 rounded-2xl border border-emerald-200">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-emerald-600" />
                      Pengaturan Jadwal & Titik COD Kampus
                    </h3>

                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold text-stone-700">
                        Pilih Titik Lokasi COD di {listing.campus.shortName}:
                      </label>
                      <select
                        value={selectedCodPointId}
                        onChange={(e) => setSelectedCodPointId(e.target.value)}
                        required
                        className="w-full px-3 py-2.5 bg-white border border-stone-300 rounded-xl text-xs font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        {campusCodPoints.map((cp: any) => (
                          <option key={cp.id} value={cp.id}>
                            {cp.name} {cp.id === listing.codPointId ? "(Default Penjual)" : ""}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="block text-[11px] font-bold text-stone-700 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                          Tanggal Ketemuan:
                        </label>
                        <input
                          type="date"
                          value={scheduledDate}
                          onChange={(e) => setScheduledDate(e.target.value)}
                          required
                          className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[11px] font-bold text-stone-700 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-emerald-600" />
                          Jam Ketemuan (WIB):
                        </label>
                        <input
                          type="time"
                          value={scheduledTime}
                          onChange={(e) => setScheduledTime(e.target.value)}
                          required
                          className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <label className="block text-[11px] font-bold text-stone-700">
                        Metode Pembayaran:
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod("CASH")}
                          className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                            paymentMethod === "CASH"
                              ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                              : "bg-white text-stone-800 border-stone-300 hover:border-stone-400"
                          }`}
                        >
                          <div className="flex items-center gap-1.5 font-bold text-xs">
                            <Banknote className="w-4 h-4" />
                            Tunai saat COD
                          </div>
                          <span className={`text-[10px] mt-1 ${paymentMethod === "CASH" ? "text-emerald-100" : "text-stone-500"}`}>
                            Bayar tunai pas saat ketemu di titik COD.
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={!hasQris}
                          onClick={() => hasQris && setPaymentMethod("QRIS")}
                          className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                            !hasQris
                              ? "bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed opacity-60"
                              : paymentMethod === "QRIS"
                              ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                              : "bg-white text-stone-800 border-stone-300 hover:border-stone-400"
                          }`}
                        >
                          <div className="flex items-center gap-1.5 font-bold text-xs">
                            <QrCode className="w-4 h-4" />
                            QRIS Peer-to-Peer
                          </div>
                          <span className={`text-[10px] mt-1 ${paymentMethod === "QRIS" ? "text-emerald-100" : "text-stone-500"}`}>
                            {hasQris ? "Scan kode QRIS penjual setelah jadwal disetujui." : "Penjual hanya menerima tunai."}
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-stone-700">
                        Catatan Pertemuan (Opsional):
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: Mohon tunggu di depan lobi utama ya kak."
                        value={meetingNotes}
                        onChange={(e) => setMeetingNotes(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isPending}
                    className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-sm shadow-md hover:shadow-lg transition-all text-center flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Jadwalkan COD Kampus (Fee Rp3.000)</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <p className="text-[10px] text-center text-stone-400 mt-2">
                    Transaksi aman dengan sistem konfirmasi penjual & pembeli.
                  </p>
                </form>
              ) : (
                <Link
                  href="/login"
                  className="w-full block py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-md transition-all text-center"
                >
                  Masuk dengan Akun Kampus (.ac.id) untuk Beli
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL KONFIRMASI HAPUS BARANG */}
      {isDeleteModalOpen && (
        <div 
          onClick={() => !isDeleting && setIsDeleteModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-stone-200"
          >
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto shadow-inner">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-xl font-black text-stone-900">Hapus Barang Ini?</h3>
              <p className="text-xs text-stone-500 leading-relaxed">
                Apakah kamu yakin ingin menghapus listing barang ini? Tindakan ini tidak dapat dibatalkan dan akan menghapus riwayat penawaran terkait.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setIsDeleteModalOpen(false)}
                className="py-3 px-4 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 font-bold text-xs transition-colors disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDeleteListing}
                className="py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Ya, Hapus</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN LIGHTBOX MODAL */}
      {isLightboxOpen && (
        <div 
          onClick={() => setIsLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          {/* Tombol Close */}
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            aria-label="Tutup pratinjau foto"
            className="absolute top-6 right-6 z-50 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors shadow-lg"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Tombol Navigasi Kiri */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }}
            aria-label="Foto sebelumnya"
            className="absolute left-4 sm:left-8 z-50 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors shadow-lg"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Tombol Navigasi Kanan */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedImageIndex((prev) => (prev + 1) % images.length);
            }}
            aria-label="Foto berikutnya"
            className="absolute right-4 sm:right-8 z-50 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors shadow-lg"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Konten Lightbox */}
          <div 
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-[92vw] max-h-[85vh] flex flex-col items-center justify-center space-y-4"
          >
            <div className="relative max-h-[75vh] max-w-[90vw] overflow-hidden rounded-2xl bg-black/40 flex items-center justify-center p-2">
              <SafeImage
                src={currentImage?.url}
                alt={listing.title}
                courseCode={listing.courseCode}
                title={listing.title}
                category={listing.category}
                angle={currentAngle}
                className="max-h-[75vh] max-w-[90vw] object-contain rounded-xl shadow-2xl"
              />
            </div>

            <div className="text-center space-y-1">
              <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-600 text-white font-extrabold text-xs shadow-md">
                {getAngleLabel(currentAngle)} ({selectedImageIndex + 1} dari {images.length})
              </span>
              <p className="text-stone-300 text-xs font-medium truncate max-w-md">
                {listing.title} ({listing.courseCode})
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
