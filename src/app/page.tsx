import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ListingCard } from "@/components/ListingCard";
import {
  BookOpen,
  ShieldCheck,
  MapPin,
  ArrowRight,
  Search,
} from "lucide-react";

export default async function HomePage() {
  const featuredListings = await prisma.listing.findMany({
    where: { status: "AVAILABLE" },
    take: 4,
    orderBy: [{ isHighlighted: "desc" }, { createdAt: "desc" }],
    include: {
      campus: true,
      codPoint: true,
      seller: {
        select: {
          name: true,
          isVerified: true,
          faculty: true,
        },
      },
      images: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-950 font-sans selection:bg-emerald-100 selection:text-emerald-900">
      <Navbar />

      <main className="flex-1">
        {/* 1. HERO SECTION */}
        <section className="max-w-5xl mx-auto px-6 pt-16 pb-16 md:pt-24 md:pb-20 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-slate-200 bg-white text-xs font-medium text-emerald-700 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Khusus Mahasiswa Terverifikasi (.ac.id) — COD Kampus Tanpa Ongkir
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-slate-950 tracking-tight leading-[1.15] max-w-4xl mx-auto">
            Buku kuliah mahal dan cuma dipakai satu semester.{" "}
            <span className="text-emerald-600">Putar lagi di kampus.</span>
          </h1>

          <p className="text-slate-500 text-base md:text-lg leading-relaxed max-w-2xl mx-auto font-normal">
            BukuLoop menghubungkan mahasiswa satu kampus untuk jual-beli buku teks, diktat, dan alat praktikum berdasarkan Kode Mata Kuliah — ketemu langsung di titik COD aman.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/catalog"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-sm transition-all"
            >
              <span>Jelajahi Katalog MK</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/listings/create"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-slate-200 text-slate-900 hover:bg-slate-50 font-semibold text-sm transition-all"
            >
              Jual Barang Kuliah
            </Link>
          </div>

          {/* 3 Stats Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-10 max-w-3xl mx-auto">
            <div className="rounded-2xl border border-slate-200/70 p-5 bg-slate-50/50 text-center">
              <div className="text-2xl font-extrabold text-slate-950 font-mono">50–75%</div>
              <div className="text-xs text-slate-500 font-medium mt-0.5">Hemat dibanding harga baru pasaran</div>
            </div>
            <div className="rounded-2xl border border-slate-200/70 p-5 bg-slate-50/50 text-center">
              <div className="text-2xl font-extrabold text-emerald-700 font-mono">Rp0</div>
              <div className="text-xs text-slate-500 font-medium mt-0.5">Ongkos kirim dengan COD kampus</div>
            </div>
            <div className="rounded-2xl border border-slate-200/70 p-5 bg-slate-50/50 text-center">
              <div className="text-2xl font-extrabold text-slate-950 font-mono">Rp3.000</div>
              <div className="text-xs text-slate-500 font-medium mt-0.5">Biaya layanan transparan per transaksi</div>
            </div>
          </div>
        </section>

        {/* 2. ETALASE PILIHAN KATALOG */}
        <section className="max-w-5xl mx-auto px-6 py-12 border-t border-slate-100">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 block mb-2">
                KATALOG KAMPUS
              </span>
              <h2 className="text-2xl font-extrabold text-slate-950 tracking-tight">
                Pilihan Buku & Alat Kuliah Terbaru
              </h2>
            </div>
            <Link
              href="/catalog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800 transition-colors"
            >
              <span>Lihat Semua Katalog MK</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {featuredListings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredListings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="p-12 text-center rounded-2xl border border-dashed border-slate-200 text-slate-500">
              Belum ada listing aktif saat ini.
            </div>
          )}
        </section>

        {/* 3. BAGIAN MASALAHNYA */}
        <section className="max-w-5xl mx-auto px-6 py-16 md:py-20 border-t border-slate-100">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 block mb-2">
              MASALAHNYA
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
              Beli baru menguras kantong. Beli bekas pun repot.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-slate-200/70 border-l-4 border-l-rose-500 p-7 bg-white shadow-2xs space-y-3">
              <h3 className="font-bold text-slate-950 text-base">
                1. Harga buku & alat baru mahal
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Buku teks kuliah sering menembus ratusan ribu hingga jutaan rupiah, padahal hanya dipakai satu semester oleh mahasiswa.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/70 border-l-4 border-l-rose-500 p-7 bg-white shadow-2xs space-y-3">
              <h3 className="font-bold text-slate-950 text-base">
                2. Info tersebar tanpa konteks MK
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Barang bekas tercecer di grup WhatsApp dan marketplace umum tanpa filter kode mata kuliah atau kampus yang sama.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/70 border-l-4 border-l-rose-500 p-7 bg-white shadow-2xs space-y-3">
              <h3 className="font-bold text-slate-950 text-base">
                3. Ongkir mahal & rawan penipuan
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Belanja lintas kota membebani ongkir untuk buku yang berat, sementara COD di luar kampus kurang terverifikasi.
              </p>
            </div>
          </div>
        </section>

        {/* 4. BAGIAN SOLUSINYA */}
        <section className="max-w-5xl mx-auto px-6 py-16 md:py-20 border-t border-slate-100 bg-slate-50/50 rounded-3xl my-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 block mb-2">
              SOLUSINYA
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
              Satu tempat untuk kebutuhan kuliah lintas semester.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200/70 p-7 bg-white shadow-2xs space-y-4">
              <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-950 text-base">
                Kurasi per Kode Mata Kuliah
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Cari buku berdasarkan Kode MK (misal <code className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-mono text-xs">EKO101</code>, <code className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-mono text-xs">IF2120</code>) dan semester, bukan sekadar kategori umum yang membingungkan.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/70 p-7 bg-white shadow-2xs space-y-4">
              <div className="w-11 h-11 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-950 text-base">
                  Verifikasi Mahasiswa Kampus
                </h3>
                <span className="bg-emerald-100 text-emerald-700 text-[11px] font-bold px-2 py-0.5 rounded-full">
                  UNGGULAN
                </span>
              </div>
              <p className="text-slate-500 text-sm leading-relaxed">
                Hanya mahasiswa dengan email institusi (.ac.id) yang dapat bertransaksi di BukuLoop, sehingga komunitas jual-beli jauh lebih aman dan relevan.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/70 p-7 bg-white shadow-2xs space-y-4">
              <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-950 text-base">
                Titik COD Aman di Kampus
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Sepakati jadwal temu di perpustakaan, gazebo fakultas, atau student center kampus terdekat tanpa biaya ongkos kirim.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/70 p-7 bg-white shadow-2xs space-y-4">
              <div className="w-11 h-11 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center">
                <Search className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-950 text-base">
                Wishlist &quot;Buku Ini Dicari&quot;
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Posting buku atau alat yang kamu butuhkan untuk semester ini, dan biarkan kakak tingkat menawarkan barangnya langsung kepadamu.
              </p>
            </div>
          </div>
        </section>

        {/* 5. BAGIAN CARA KERJA */}
        <section id="how-it-works" className="max-w-5xl mx-auto px-6 py-16 md:py-20 border-t border-slate-100">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 block mb-2">
              CARA KERJA
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
              Empat langkah, mulai semester ini.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-full bg-slate-950 text-white font-bold flex items-center justify-center text-sm">
                1
              </div>
              <h3 className="font-bold text-slate-950 text-base">
                Masuk dengan akun kampus
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Verifikasi email institusi (.ac.id) atau gunakan akun demo sekali klik untuk langsung mulai.
              </p>
            </div>

            <div className="space-y-4">
              <div className="w-10 h-10 rounded-full bg-slate-950 text-white font-bold flex items-center justify-center text-sm">
                2
              </div>
              <h3 className="font-bold text-slate-950 text-base">
                Cari Kode MK atau posting barang
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Temukan buku hemat hingga 75% atau pasang foto 3 sudut standar dalam hitungan detik.
              </p>
            </div>

            <div className="space-y-4">
              <div className="w-10 h-10 rounded-full bg-slate-950 text-white font-bold flex items-center justify-center text-sm">
                3
              </div>
              <h3 className="font-bold text-slate-950 text-base">
                Ajukan jadwal COD kampus
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Pilih titik temu aman di kampus dan waktu yang cocok dengan jam kuliah.
              </p>
            </div>

            <div className="space-y-4">
              <div className="w-10 h-10 rounded-full bg-slate-950 text-white font-bold flex items-center justify-center text-sm">
                4
              </div>
              <h3 className="font-bold text-slate-950 text-base">
                Serah terima & selesai
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Cek kondisi fisik barang secara langsung saat COD, konfirmasi, dan selesai tanpa ongkos kirim.
              </p>
            </div>
          </div>
        </section>

        {/* 6. BAGIAN KENAPA BERBEDA (TABEL PERBANDINGAN) */}
        <section className="max-w-5xl mx-auto px-6 py-16 md:py-20 border-t border-slate-100">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 block mb-2">
              KENAPA BERBEDA
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
              Yang belum dilakukan marketplace biasa.
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200/80 overflow-hidden bg-white shadow-2xs">
            <div className="grid grid-cols-12 bg-slate-100/80 border-b border-slate-200/80 text-xs font-bold uppercase tracking-wider text-slate-700 py-3.5 px-6">
              <div className="col-span-6 sm:col-span-6">Kemampuan & Fitur</div>
              <div className="col-span-3 sm:col-span-3 text-center">Grup WA / Marketplace Umum</div>
              <div className="col-span-3 sm:col-span-3 text-center text-emerald-700">BukuLoop</div>
            </div>

            <div className="divide-y divide-slate-100 text-sm">
              <div className="grid grid-cols-12 py-4 px-6 items-center hover:bg-slate-50/50">
                <div className="col-span-6 font-medium text-slate-800">
                  Filter berdasarkan Kode Mata Kuliah & Semester
                </div>
                <div className="col-span-3 text-center text-rose-500 font-bold">✕</div>
                <div className="col-span-3 text-center text-emerald-600 font-bold bg-emerald-50/40 py-2 rounded">✓</div>
              </div>

              <div className="grid grid-cols-12 py-4 px-6 items-center hover:bg-slate-50/50">
                <div className="col-span-6 font-medium text-slate-800">
                  Khusus mahasiswa terverifikasi email kampus (.ac.id)
                </div>
                <div className="col-span-3 text-center text-rose-500 font-bold">✕</div>
                <div className="col-span-3 text-center text-emerald-600 font-bold bg-emerald-50/40 py-2 rounded">✓</div>
              </div>

              <div className="grid grid-cols-12 py-4 px-6 items-center hover:bg-slate-50/50">
                <div className="col-span-6 font-medium text-slate-800">
                  Titik COD aman terkurasi di dalam area kampus
                </div>
                <div className="col-span-3 text-center text-amber-600 font-medium text-xs">Sebagian</div>
                <div className="col-span-3 text-center text-emerald-600 font-bold bg-emerald-50/40 py-2 rounded">✓</div>
              </div>

              <div className="grid grid-cols-12 py-4 px-6 items-center hover:bg-slate-50/50">
                <div className="col-span-6 font-medium text-slate-800">
                  Standar foto 3 sudut & label kondisi fisik jujur
                </div>
                <div className="col-span-3 text-center text-rose-500 font-bold">✕</div>
                <div className="col-span-3 text-center text-emerald-600 font-bold bg-emerald-50/40 py-2 rounded">✓</div>
              </div>

              <div className="grid grid-cols-12 py-4 px-6 items-center hover:bg-slate-50/50">
                <div className="col-span-6 font-medium text-slate-800">
                  Fitur Reverse Marketplace / Wishlist buku dicari
                </div>
                <div className="col-span-3 text-center text-rose-500 font-bold">✕</div>
                <div className="col-span-3 text-center text-emerald-600 font-bold bg-emerald-50/40 py-2 rounded">✓</div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. BANNER AJAKAN BAWAH (CTA CARD) */}
        <section className="max-w-5xl mx-auto px-6 pb-20">
          <div className="rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-600 px-8 py-14 text-center text-white shadow-lg space-y-6 relative overflow-hidden">
            <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
            
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight max-w-xl mx-auto leading-snug">
              Jangan biarkan buku kuliahmu menumpuk di kos.
            </h2>
            <p className="text-emerald-50 text-sm sm:text-base max-w-lg mx-auto">
              Mulai jual buku semester lalu atau temukan perlengkapan kuliah hemat hari ini.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                href="/catalog"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white text-emerald-700 font-semibold text-sm hover:bg-emerald-50 transition-colors shadow-sm"
              >
                Jelajahi Katalog
              </Link>
              <Link
                href="/listings/create"
                className="w-full sm:w-auto px-6 py-3 rounded-xl border border-white/40 text-white hover:bg-white/10 font-semibold text-sm transition-colors"
              >
                Jual Barang Sekarang
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
