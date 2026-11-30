"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck, 
  Zap, 
  Store, 
  BookOpen, 
  ArrowRight, 
  X, 
  Building2, 
  Printer, 
  Coffee, 
  GraduationCap, 
  Check,
  Info,
  QrCode,
  CreditCard,
  Wallet
} from "lucide-react";

interface PlanItem {
  id: string;
  name: string;
  category: "student" | "merchant";
  price: string;
  priceValue: number;
  badge?: string;
  description: string;
  features: string[];
  recommended?: boolean;
  popular?: boolean;
  buttonText: string;
}

export default function PaketMitraClient() {
  const [selectedPlan, setSelectedPlan] = useState<PlanItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [contactInput, setContactInput] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"QRIS" | "TRANSFER" | "EWALLET">("QRIS");
  const [successMessage, setSuccessMessage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const studentPlans: PlanItem[] = [
    {
      id: "student-basic",
      name: "Gratis (Basic)",
      category: "student",
      price: "Rp0 / selamanya",
      priceValue: 0,
      description: "Ideal untuk mahasiswa yang ingin menjual buku & alat kuliah sesekali.",
      features: [
        "Maksimal 3 iklan aktif bersamaan",
        "Posisi katalog standar",
        "Biaya layanan COD Rp3.000 / transaksi",
        "Maksimal 2 postingan Barang Dicari (Wishlist)",
      ],
      buttonText: "Paket Dasar Aktif",
    },
    {
      id: "student-boost",
      name: "Boost Iklan Satuan",
      category: "student",
      price: "Rp5.000 / 7 hari",
      priceValue: 5000,
      badge: "Direkomendasikan",
      description: "Sangat ampuh untuk buku teks harga tinggi & minggu awal kuliah.",
      features: [
        "Iklan disematkan di posisi teratas (Pinned) pada pencarian Kode MK terkait",
        "Label sorotan 'Direkomendasikan' pada kartu barang",
        "Jangkauan prioritas ke mahasiswa satu fakultas",
        "Biaya layanan COD standar Rp3.000",
      ],
      recommended: true,
      buttonText: "Pilih Boost Iklan",
    },
    {
      id: "student-plus",
      name: "BukuLoop Plus",
      category: "student",
      price: "Rp15.000 / bulan",
      priceValue: 15000,
      badge: "PALING POPULER",
      description: "Solusi lengkap mahasiswa aktif untuk cuan maksimal & belanja hemat.",
      features: [
        "Bebas biaya layanan COD Rp3.000 di setiap transaksi",
        "Pasang iklan barang tanpa batas",
        "Badge Verified Plus untuk meningkatkan kepercayaan pembeli",
        "Akses prioritas menawarkan barang ke daftar Barang Dicari (Wishlist)",
      ],
      popular: true,
      buttonText: "Aktivasi BukuLoop Plus",
    },
  ];

  const merchantPlans: PlanItem[] = [
    {
      id: "merchant-catalog",
      name: "Mitra Katalog Kampus",
      category: "merchant",
      price: "Rp99.000 / bulan",
      priceValue: 99000,
      description: "Tampilkan produk & jasa usaha Anda langsung ke layar ribuan mahasiswa.",
      features: [
        "Akun bisnis berlabel resmi 'Mitra Resmi' di direktori kampus",
        "Memajang hingga 20 produk / jasa aktif di katalog",
        "Tautan langsung ke WhatsApp & Google Maps lokasi usaha",
        "Laporan interaksi dan klik bulanan",
      ],
      buttonText: "Daftar Mitra Katalog",
    },
    {
      id: "merchant-sponsor",
      name: "Mitra Sponsor Kode MK",
      category: "merchant",
      price: "Rp249.000 / bulan",
      priceValue: 249000,
      badge: "TERLARIS B2B",
      description: "Dominasi halaman mata kuliah ketika stok buku preloved sedang kosong.",
      features: [
        "Seluruh fitur Mitra Katalog Kampus",
        "Banner rekomendasi otomatis di halaman mata kuliah terkait (muncul saat stok preloved habis)",
        "Status Titik COD Resmi Kampus (Official Spot)",
        "Broadcast prioritas ke mahasiswa baru per semester",
      ],
      popular: true,
      buttonText: "Daftar Mitra Sponsor",
    },
  ];

  const localCategories = [
    {
      icon: Printer,
      title: "Percetakan & Fotokopi Diktat",
      desc: "Cetak modul kuliah, jilid skripsi, print tugas kilat dekat kampus.",
    },
    {
      icon: BookOpen,
      title: "Toko ATK, Kalkulator & Jas Lab",
      desc: "Penyedia perlengkapan praktikum, alat tulis, dan kalkulator saintifik.",
    },
    {
      icon: GraduationCap,
      title: "Lembaga Kursus & Pelatihan",
      desc: "Bimbingan belajar, kursus bahasa, koding, dan persiapan karir mahasiswa.",
    },
    {
      icon: Coffee,
      title: "Kafe / Coworking Space",
      desc: "Tempat nongkrong favorit mahasiswa sekaligus Titik COD Resmi BukuLoop.",
    },
  ];

  const handleOpenModal = (plan: PlanItem) => {
    setSelectedPlan(plan);
    setNameInput("");
    setContactInput("");
    setPaymentMethod("QRIS");
    setSuccessMessage(false);
    setIsModalOpen(true);
  };

  const handleConfirmActivation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;
    setIsSubmitting(true);

    const paymentLabelMap: Record<string, string> = {
      QRIS: "QRIS BukuLoop (Instan)",
      TRANSFER: "Transfer Bank / Virtual Account",
      EWALLET: "E-Wallet (GoPay/DANA/OVO/ShopeePay)",
    };

    const paymentStr = selectedPlan.priceValue > 0 ? (paymentLabelMap[paymentMethod] || paymentMethod) : "Gratis (Tanpa Pembayaran)";

    try {
      const res = await fetch("/api/package-inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageName: selectedPlan.name,
          category: selectedPlan.category === "student" ? "B2C" : "B2B",
          priceLabel: selectedPlan.price,
          priceValue: selectedPlan.priceValue,
          applicantName: nameInput,
          contact: contactInput,
          notes: `Metode Pembayaran: ${paymentStr} | Halaman /paket-mitra (${selectedPlan.id})`,
        }),
      });

      if (!res.ok) {
        throw new Error("Gagal menyimpan pengajuan paket.");
      }

      setIsSubmitting(false);
      setSuccessMessage(true);
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
      alert("Terjadi kesalahan saat menyimpan pengajuan. Silakan coba lagi.");
    }
  };

  const formatIDR = (val: number) => {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(val);
  };

  const isPaid = selectedPlan ? selectedPlan.priceValue > 0 : false;

  return (
    <div className="bg-slate-50 text-slate-900 pb-16 w-full">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-emerald-950 via-emerald-900 to-slate-900 text-white pt-14 pb-16 md:pt-20 md:pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden rounded-3xl mx-4 sm:mx-6 lg:mx-8 mt-6">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs sm:text-sm font-semibold backdrop-blur-sm shadow-sm">
            <Sparkles className="w-4 h-4 text-emerald-300" />
            <span>Model Bisnis & Kemitraan Kampus</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Mulai Gratis, Tingkatkan Penjualan & Jangkauan Kampus
          </h1>

          <p className="max-w-3xl mx-auto text-sm sm:text-lg text-emerald-100/90 leading-relaxed font-normal">
            Transparansi biaya layanan COD Rp3.000 per transaksi, paket akselerasi penjualan mahasiswa, hingga kemitraan resmi untuk usaha sekitar kampus.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs sm:text-sm font-medium text-emerald-200">
            <div className="flex items-center gap-1.5 bg-white/10 px-3.5 py-2 rounded-xl backdrop-blur-sm border border-white/10">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Aman & Terverifikasi .ac.id</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 px-3.5 py-2 rounded-xl backdrop-blur-sm border border-white/10">
              <Zap className="w-4 h-4 text-emerald-400" />
              <span>COD Langsung di Area Kampus</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 px-3.5 py-2 rounded-xl backdrop-blur-sm border border-white/10">
              <Store className="w-4 h-4 text-emerald-400" />
              <span>Dukungan Usaha Lokal</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20 pt-12">
        
        {/* BAGIAN 1: PAKET MAHASISWA (B2C) */}
        <section className="space-y-10 pt-4 pb-6">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <div className="inline-block px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2">
              Mahasiswa & Penjual Preloved (B2C)
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Pilih Paket Mahasiswa Sesuai Kebutuhan Kuliahmu
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Jual buku preloved, kalkulator, dan alat praktikum lebih cepat dengan fitur promosi strategis.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch mt-12">
            {studentPlans.map((plan) => {
              const isPopular = plan.popular;
              const isRecommended = plan.recommended;

              return (
                <div
                  key={plan.id}
                  className={`relative flex flex-col bg-white rounded-3xl p-6 sm:p-8 transition-all duration-300 shadow-sm hover:shadow-xl border mt-4 md:mt-0 ${
                    isPopular
                      ? "border-emerald-500 ring-2 ring-emerald-500/20 shadow-lg scale-[1.02] md:-translate-y-2"
                      : isRecommended
                      ? "border-emerald-300 ring-1 ring-emerald-300/30"
                      : "border-slate-200"
                  }`}
                >
                  {plan.badge && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-extrabold uppercase tracking-wider shadow-sm">
                      {plan.badge}
                    </div>
                  )}

                  <div className="mb-5 pt-2">
                    <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-2xl sm:text-3xl font-extrabold text-slate-950">{plan.price}</span>
                    </div>
                    <p className="mt-2 text-xs sm:text-sm text-slate-500 leading-relaxed">{plan.description}</p>
                  </div>

                  <div className="border-t border-slate-100 my-4" />

                  <ul className="space-y-3.5 flex-1 text-xs sm:text-sm text-slate-700">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="leading-tight">{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 pt-4">
                    <button
                      type="button"
                      onClick={() => handleOpenModal(plan)}
                      className={`w-full py-3 px-4 rounded-2xl font-bold text-xs sm:text-sm transition-all shadow-sm flex items-center justify-center gap-2 ${
                        isPopular
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/30"
                          : isRecommended
                          ? "bg-emerald-100 hover:bg-emerald-200 text-emerald-900"
                          : "bg-slate-900 hover:bg-slate-800 text-white"
                      }`}
                    >
                      <span>{plan.buttonText}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Info Box: COD Fee Transparency */}
          <div className="bg-white rounded-2xl p-6 border border-emerald-200/80 shadow-sm flex flex-col md:flex-row items-center gap-5 mt-8">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Info className="w-6 h-6" />
            </div>
            <div className="flex-1 text-center md:text-left space-y-1">
              <h4 className="font-bold text-slate-900 text-base">Transparansi Biaya Layanan COD Kampus</h4>
              <p className="text-xs sm:text-sm text-slate-600">
                Biaya layanan COD standar sebesar <strong className="text-slate-900">Rp3.000</strong> dikenakan untuk menjaga operasional verifikasi titik temu aman di area kampus. Khusus pengguna <strong className="text-emerald-700">BukuLoop Plus</strong>, biaya ini digratiskan sepenuhnya tanpa batas transaksi!
              </p>
            </div>
          </div>
        </section>

        {/* BAGIAN 2: PAKET MITRA USAHA KAMPUS (B2B) */}
        <section className="space-y-12 pt-12 border-t border-slate-200">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <div className="inline-block px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2">
              Mitra Usaha & Bisnis Sekitar Kampus (B2B)
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Kembangkan Usaha Anda Bersama Komunitas Mahasiswa
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Terhubung langsung dengan ribuan mahasiswa aktif setiap hari di sekitar kampus Anda.
            </p>
          </div>

          {/* 4 Kategori Mitra Lokal */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mt-8">
            {localCategories.map((cat, idx) => {
              const IconComp = cat.icon;
              return (
                <div key={idx} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col items-start space-y-3 hover:border-emerald-300 transition-all group">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                    <IconComp className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-base">{cat.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{cat.desc}</p>
                </div>
              );
            })}
          </div>

          {/* 2 Kartu Paket Kemitraan Sejajar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto items-stretch mt-10">
            {merchantPlans.map((plan) => {
              const isPopular = plan.popular;

              return (
                <div
                  key={plan.id}
                  className={`relative flex flex-col bg-white rounded-3xl p-6 sm:p-8 transition-all duration-300 shadow-sm hover:shadow-xl border mt-4 md:mt-0 ${
                    isPopular
                      ? "border-emerald-500 ring-2 ring-emerald-500/20 shadow-lg"
                      : "border-slate-200"
                  }`}
                >
                  {plan.badge && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-extrabold uppercase tracking-wider shadow-sm">
                      {plan.badge}
                    </div>
                  )}

                  <div className="mb-5 flex items-start justify-between pt-2">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 mb-1">
                        <Building2 className="w-4 h-4" />
                        <span>Kemitraan Usaha Lokal</span>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900">{plan.name}</h3>
                    </div>
                  </div>

                  <div className="mb-3">
                    <span className="text-2xl sm:text-3xl font-extrabold text-slate-950">{plan.price}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-6">{plan.description}</p>

                  <div className="border-t border-slate-100 my-2" />

                  <ul className="space-y-3.5 flex-1 text-xs sm:text-sm text-slate-700 py-4">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="leading-tight">{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 pt-2">
                    <button
                      type="button"
                      onClick={() => handleOpenModal(plan)}
                      className={`w-full py-3 px-4 rounded-2xl font-bold text-xs sm:text-sm transition-all shadow-sm flex items-center justify-center gap-2 ${
                        isPopular
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/30"
                          : "bg-slate-900 hover:bg-slate-800 text-white"
                      }`}
                    >
                      <span>{plan.buttonText}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* FAQ / Bottom CTA Section */}
        <section className="bg-emerald-950 text-white rounded-3xl p-8 sm:p-12 text-center space-y-6 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <h3 className="text-2xl sm:text-3xl font-extrabold">Punya Pertanyaan Seputar Kemitraan Kampus?</h3>
            <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed">
              Tim BukuLoop siap membantu kampus, himpunan mahasiswa, maupun pemilik usaha lokal untuk berkolaborasi membangun ekosistem sirkular kampus yang berkelanjutan.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-4">
              <Link
                href="/catalog"
                className="px-6 py-3 rounded-2xl bg-white text-emerald-950 font-bold text-xs sm:text-sm hover:bg-emerald-50 transition-colors shadow-sm inline-flex items-center gap-2"
              >
                <span>Lihat Katalog MK</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="https://wa.me/6281234567890"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 rounded-2xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm transition-colors border border-emerald-700 inline-flex items-center gap-2"
              >
                <span>Hubungi Tim Kemitraan</span>
              </a>
            </div>
          </div>
        </section>

      </div>

      {/* MODAL INTERAKTIF SIMULASI PENDAFTARAN / AKTIVASI (LAYOUT 2 KOLOM MELEBAR) */}
      {isModalOpen && selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
          <div className={`w-full ${isPaid ? "max-w-3xl lg:max-w-4xl" : "max-w-lg"} max-h-[92vh] flex flex-col overflow-hidden rounded-3xl bg-white shadow-2xl border border-slate-100 relative my-auto`}>
            
            {/* Header Tetap */}
            <div className="shrink-0 flex items-start justify-between px-6 py-4 border-b border-slate-100 bg-white z-10">
              <div>
                <div className="inline-block px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase mb-1">
                  {selectedPlan.category === "student" ? "Paket Mahasiswa" : "Mitra Usaha B2B"}
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900">Aktivasi {selectedPlan.name}</h3>
                <p className="text-xs text-slate-500">Lengkapi data diri dan rincian aktivasi paket.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Isi Form / Konten (Scrollable) */}
            <div className="flex-1 overflow-y-auto px-6 py-5 bg-slate-50/50">
              {!successMessage ? (
                <form id="activation-form" onSubmit={handleConfirmActivation} className="space-y-4">
                  {isPaid ? (
                    // LAYOUT 2 KOLOM (Untuk Paket Berbayar)
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                      
                      {/* KOLOM KIRI: Rincian Paket & Data Pemohon */}
                      <div className="space-y-4">
                        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm space-y-2">
                          <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Ringkasan Paket</span>
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-500">Nama Paket:</span>
                            <span className="font-bold text-slate-900">{selectedPlan.name}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-500">Harga / Ketentuan:</span>
                            <span className="font-extrabold text-emerald-700">{selectedPlan.price}</span>
                          </div>
                          {selectedPlan.category === "student" && (
                            <div className="flex justify-between text-xs pt-1 border-t border-slate-100">
                              <span className="text-slate-500">Biaya COD:</span>
                              <span className="font-semibold text-slate-800">
                                {selectedPlan.id === "student-plus" ? "Bebas Biaya (Rp0)" : "Rp3.000 / transaksi"}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-3 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              Nama Lengkap / Nama Usaha
                            </label>
                            <input
                              type="text"
                              required
                              value={nameInput}
                              onChange={(e) => setNameInput(e.target.value)}
                              placeholder="Cth: Budi Santoso / Fotokopi Berkah"
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              Nomor WhatsApp / Email (.ac.id)
                            </label>
                            <input
                              type="text"
                              required
                              value={contactInput}
                              onChange={(e) => setContactInput(e.target.value)}
                              placeholder="Cth: 081234567890 / budi@ui.ac.id"
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                          </div>
                        </div>
                      </div>

                      {/* KOLOM KANAN: Metode & Instruksi Pembayaran */}
                      <div className="space-y-4 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm">
                        <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Metode Pembayaran</span>
                        
                        <div className="grid grid-cols-1 gap-2">
                          <label 
                            onClick={() => setPaymentMethod("QRIS")}
                            className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-all ${
                              paymentMethod === "QRIS"
                                ? "border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-600/30"
                                : "border-slate-200 hover:bg-slate-50"
                            }`}
                          >
                            <input
                              type="radio"
                              name="paymentMethod"
                              checked={paymentMethod === "QRIS"}
                              onChange={() => setPaymentMethod("QRIS")}
                              className="text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                            />
                            <div className="flex items-center gap-2 flex-1">
                              <QrCode className="w-4 h-4 text-emerald-600 shrink-0" />
                              <span className="text-xs font-bold text-slate-900">QRIS BukuLoop (Instan)</span>
                            </div>
                          </label>

                          <label 
                            onClick={() => setPaymentMethod("TRANSFER")}
                            className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-all ${
                              paymentMethod === "TRANSFER"
                                ? "border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-600/30"
                                : "border-slate-200 hover:bg-slate-50"
                            }`}
                          >
                            <input
                              type="radio"
                              name="paymentMethod"
                              checked={paymentMethod === "TRANSFER"}
                              onChange={() => setPaymentMethod("TRANSFER")}
                              className="text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                            />
                            <div className="flex items-center gap-2 flex-1">
                              <CreditCard className="w-4 h-4 text-emerald-600 shrink-0" />
                              <span className="text-xs font-bold text-slate-900">Transfer Bank / VA</span>
                            </div>
                          </label>

                          <label 
                            onClick={() => setPaymentMethod("EWALLET")}
                            className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-all ${
                              paymentMethod === "EWALLET"
                                ? "border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-600/30"
                                : "border-slate-200 hover:bg-slate-50"
                            }`}
                          >
                            <input
                              type="radio"
                              name="paymentMethod"
                              checked={paymentMethod === "EWALLET"}
                              onChange={() => setPaymentMethod("EWALLET")}
                              className="text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                            />
                            <div className="flex items-center gap-2 flex-1">
                              <Wallet className="w-4 h-4 text-emerald-600 shrink-0" />
                              <span className="text-xs font-bold text-slate-900">E-Wallet (GoPay/OVO/DANA)</span>
                            </div>
                          </label>
                        </div>

                        {/* Kotak Detail Pembayaran Kompak */}
                        <div className="bg-slate-900 text-white rounded-2xl p-3.5 space-y-2 shadow-inner">
                          {paymentMethod === "QRIS" && (
                            <div className="flex items-center gap-3">
                              <div className="w-20 h-20 bg-white p-1.5 rounded-xl shrink-0 flex items-center justify-center">
                                <svg viewBox="0 0 100 100" className="w-full h-full text-slate-900 fill-current">
                                  <path d="M10 10h25v25H10zM15 15v15h15V15H15zM40 10h15v15H40zM65 10h25v25H65zM70 15v15h15V15H70zM10 40h15v15H10zM35 35h15v15H35zM60 40h15v15H60zM85 35h15v15H85zM40 60h15v15H40zM65 65h25v25H65zM70 70v15h15V70H70zM10 65h25v25H10zM15 70v15h15V70H15z" />
                                </svg>
                              </div>
                              <div className="space-y-0.5 text-xs">
                                <span className="font-extrabold text-emerald-400 block">QRIS BukuLoop Official</span>
                                <span className="text-slate-200 block">Tagihan: <strong className="text-white">{formatIDR(selectedPlan.priceValue)}</strong></span>
                                <span className="text-[10px] text-slate-400 block leading-tight">Scan dengan m-banking atau e-wallet apa saja</span>
                              </div>
                            </div>
                          )}

                          {paymentMethod === "TRANSFER" && (
                            <div className="space-y-1 text-xs">
                              <div className="flex justify-between text-slate-300">
                                <span>Bank / VA:</span>
                                <span className="font-bold text-white">BCA / Mandiri VA</span>
                              </div>
                              <div className="flex justify-between text-slate-300">
                                <span>No VA:</span>
                                <span className="font-mono font-bold text-emerald-400">8801 2026 0700 1234</span>
                              </div>
                              <div className="flex justify-between text-slate-300 pt-1 border-t border-slate-800">
                                <span>Total:</span>
                                <span className="font-extrabold text-emerald-400">{formatIDR(selectedPlan.priceValue)}</span>
                              </div>
                            </div>
                          )}

                          {paymentMethod === "EWALLET" && (
                            <div className="space-y-1 text-xs">
                              <div className="flex justify-between text-slate-300">
                                <span>E-Wallet:</span>
                                <span className="font-bold text-white">GoPay / OVO / DANA</span>
                              </div>
                              <div className="flex justify-between text-slate-300">
                                <span>Nomor:</span>
                                <span className="font-mono font-bold text-emerald-400">0812-2026-0700</span>
                              </div>
                              <div className="flex justify-between text-slate-300 pt-1 border-t border-slate-800">
                                <span>Total:</span>
                                <span className="font-extrabold text-emerald-400">{formatIDR(selectedPlan.priceValue)}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                    </div>
                  ) : (
                    // LAYOUT 1 KOLOM (Untuk Paket Gratis Rp0)
                    <div className="space-y-4 max-w-sm mx-auto">
                      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm space-y-2">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Nama Paket:</span>
                          <span className="font-bold text-slate-900">{selectedPlan.name}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Harga / Ketentuan:</span>
                          <span className="font-extrabold text-emerald-700">{selectedPlan.price}</span>
                        </div>
                        <div className="flex justify-between text-xs pt-1 border-t border-slate-100">
                          <span className="text-slate-500">Biaya COD:</span>
                          <span className="font-semibold text-slate-800">Rp3.000 / transaksi</span>
                        </div>
                      </div>

                      <div className="space-y-3 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Nama Lengkap / Nama Usaha
                          </label>
                          <input
                            type="text"
                            required
                            value={nameInput}
                            onChange={(e) => setNameInput(e.target.value)}
                            placeholder="Cth: Budi Santoso"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Nomor WhatsApp / Email (.ac.id)
                          </label>
                          <input
                            type="text"
                            required
                            value={contactInput}
                            onChange={(e) => setContactInput(e.target.value)}
                            placeholder="Cth: budi@ui.ac.id"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </form>
              ) : (
                <div className="text-center py-8 space-y-4 max-w-sm mx-auto">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xl font-extrabold text-slate-900">Aktivasi Berhasil Tercatat!</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      Permintaan aktivasi paket <strong className="text-slate-900">{selectedPlan.name}</strong> berhasil dicatat. Tim BukuLoop akan menghubungi <strong className="text-slate-900">{contactInput || "kontak Anda"}</strong> dalam 1x24 jam.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Tetap */}
            <div className="shrink-0 flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/70 z-10">
              {!successMessage ? (
                <>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    form="activation-form"
                    disabled={isSubmitting}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all shadow-md flex items-center gap-2 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <span>Memproses...</span>
                    ) : (
                      <>
                        <span>{isPaid ? "Konfirmasi Pembayaran & Aktivasi" : "Konfirmasi & Aktivasi Paket"}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm transition-colors"
                >
                  Kembali ke Halaman Paket
                </button>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
