"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  ShieldCheck, 
  Lock, 
  ArrowRight, 
  BookOpen, 
  LogOut, 
  Users, 
  ShoppingBag, 
  CreditCard, 
  TrendingUp, 
  FileText, 
  Building2, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  ExternalLink,
  Sparkles,
  BarChart3,
  Eye,
  UserCheck,
  Globe
} from "lucide-react";

interface UserItem {
  id: string;
  name: string;
  email: string;
  faculty: string;
  major: string;
  semester: number;
  createdAt: string;
  campus?: { name: string; shortName: string };
}

interface ListingItem {
  id: string;
  title: string;
  courseCode: string;
  price: number;
  status: string;
  createdAt: string;
  seller: { name: string; email: string };
}

interface TransactionItem {
  id: string;
  listing: { title: string; courseCode: string };
  buyer: { name: string };
  seller: { name: string };
  paymentMethod: string;
  status: string;
  platformFee: number;
  totalAmount: number;
  createdAt: string;
}

interface PackageInquiryItem {
  id: string;
  packageName: string;
  category: string;
  priceLabel: string;
  priceValue: number;
  applicantName: string;
  contact: string;
  notes: string | null;
  createdAt: string;
}

interface TopPageItem {
  path: string;
  label: string;
  count: number;
}

interface DailyTrafficItem {
  label: string;
  count: number;
}

interface AdminDashboardClientProps {
  isAuthenticated: boolean;
  stats: {
    totalUsers: number;
    totalListings: number;
    availableListings: number;
    soldListings: number;
    totalTransactions: number;
    completedTransactions: number;
    scheduledTransactions: number;
    platformFeeTotal: number;
    inquiryPackageTotal: number;
    totalRevenue: number;
    totalPageViews: number;
    uniqueVisitors: number;
    conversionRate: number;
  };
  users: UserItem[];
  listings: ListingItem[];
  transactions: TransactionItem[];
  packageInquiries: PackageInquiryItem[];
  topPages: TopPageItem[];
  dailyTraffic: DailyTrafficItem[];
}

export default function AdminDashboardClient({
  isAuthenticated,
  stats,
  users,
  listings,
  transactions,
  packageInquiries,
  topPages,
  dailyTraffic,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [pinInput, setPinInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [activeTab, setActiveTab] = useState<"overview" | "analytics" | "inquiries" | "transactions" | "users">("overview");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pinInput }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "PIN Admin tidak sesuai.");
      }

      router.refresh();
    } catch (err: any) {
      setErrorMessage(err.message || "PIN Admin tidak sesuai.");
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  const formatIDR = (val: number) => {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(val);
  };

  // Jika belum terautentikasi, tampilkan kartu login minimalis
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
        
        <div className="max-w-md w-full bg-slate-950 border border-slate-800 rounded-3xl p-8 shadow-2xl relative z-10 space-y-6">
          <div className="text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
              <Lock className="w-7 h-7" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Keamanan Pemilik Platform</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                Akses Dashboard Pemilik BukuLoop
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Masukkan PIN Admin rahasia (6 digit) untuk membuka panel kontrol ekosistem kampus.
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                PIN Admin (6 Digit)
              </label>
              <input
                type="password"
                maxLength={10}
                required
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="••••••"
                className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-center tracking-widest text-lg font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <span>Memverifikasi PIN...</span>
              ) : (
                <>
                  <span>Buka Dashboard Admin</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-800/80 text-center">
            <Link
              href="/"
              className="text-xs text-slate-400 hover:text-emerald-400 transition-colors inline-flex items-center gap-1.5 font-medium"
            >
              <span>← Kembali ke Beranda BukuLoop</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Jika sudah terautentikasi, tampilkan dashboard lengkap
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Top Navbar / Header */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-extrabold text-lg shadow-sm">
              BL
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-white text-base tracking-tight">BukuLoop Admin</h1>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold border border-emerald-500/30">
                  Mode Pemilik / Admin
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Pusat Kendali Transaksi, Mahasiswa & Kemitraan Kampus</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors"
            >
              <span>Buka Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 text-xs font-bold transition-colors flex items-center gap-2"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar Mode Admin</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">

        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Platform Live Analytics</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Selamat Datang Kembali, Pemilik BukuLoop!
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl leading-relaxed">
              Semua sistem berjalan lancar. Berikut adalah rekapitulasi data mahasiswa terdaftar, preloved aktif, transaksi COD & QRIS, serta pengajuan paket mitra terbaru.
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-4 text-center shrink-0 w-full md:w-auto">
            <span className="block text-xs text-emerald-200 uppercase tracking-wider font-bold">Total Pendapatan Platform</span>
            <span className="text-2xl sm:text-3xl font-extrabold text-white mt-1 block">
              {formatIDR(stats.totalRevenue)}
            </span>
            <span className="text-[11px] text-emerald-300/80 block mt-0.5">
              (Fee COD + Paket Mitra B2C/B2B)
            </span>
          </div>
        </div>

        {/* 4 KARTU METRIK UTAMA */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          
          {/* Kartu 1: Total Mahasiswa Terdaftar */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <Users className="w-6 h-6" />
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold">
                Aktif
              </span>
            </div>
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Mahasiswa Terdaftar</span>
              <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{stats.totalUsers}</h3>
              <p className="text-xs text-slate-500 mt-1">Akun terverifikasi kampus .ac.id</p>
            </div>
          </div>

          {/* Kartu 2: Barang Preloved Aktif & Terjual */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold">
                {stats.availableListings} Tersedia
              </span>
            </div>
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Barang Preloved</span>
              <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{stats.totalListings}</h3>
              <p className="text-xs text-slate-500 mt-1">
                <strong className="text-slate-800">{stats.availableListings}</strong> Tersedia | <strong className="text-slate-800">{stats.soldListings}</strong> Terjual
              </p>
            </div>
          </div>

          {/* Kartu 3: Transaksi COD & QRIS */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <CreditCard className="w-6 h-6" />
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold">
                {stats.completedTransactions} Selesai
              </span>
            </div>
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Transaksi COD & QRIS</span>
              <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{stats.totalTransactions}</h3>
              <p className="text-xs text-slate-500 mt-1">
                <strong className="text-slate-800">{stats.completedTransactions}</strong> Selesai | <strong className="text-slate-800">{stats.scheduledTransactions}</strong> Terjadwal
              </p>
            </div>
          </div>

          {/* Kartu 4: Akumulasi Pendapatan Platform */}
          <div className="bg-white rounded-3xl p-6 border border-emerald-300 ring-2 ring-emerald-500/10 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-sm">
                <TrendingUp className="w-6 h-6" />
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                Revenue
              </span>
            </div>
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Akumulasi Pendapatan</span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1">{formatIDR(stats.totalRevenue)}</h3>
              <p className="text-xs text-slate-500 mt-1">
                Fee COD ({formatIDR(stats.platformFeeTotal)}) + Paket ({formatIDR(stats.inquiryPackageTotal)})
              </p>
            </div>
          </div>

        </div>

        {/* TAB NAVIGATION */}
        <div className="flex border-b border-slate-200 overflow-x-auto gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`px-5 py-3 font-bold text-xs sm:text-sm whitespace-nowrap border-b-2 transition-colors ${
              activeTab === "overview"
                ? "border-emerald-600 text-emerald-700 bg-white rounded-t-2xl shadow-sm"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            📊 Ringkasan Utama
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("analytics")}
            className={`px-5 py-3 font-bold text-xs sm:text-sm whitespace-nowrap border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === "analytics"
                ? "border-emerald-600 text-emerald-700 bg-white rounded-t-2xl shadow-sm"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <BarChart3 className="w-4 h-4 text-emerald-600" />
            <span>📈 Trafik & Konversi Pasar</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("inquiries")}
            className={`px-5 py-3 font-bold text-xs sm:text-sm whitespace-nowrap border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === "inquiries"
                ? "border-emerald-600 text-emerald-700 bg-white rounded-t-2xl shadow-sm"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <span>📦 Pengajuan Paket ({packageInquiries.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("transactions")}
            className={`px-5 py-3 font-bold text-xs sm:text-sm whitespace-nowrap border-b-2 transition-colors ${
              activeTab === "transactions"
                ? "border-emerald-600 text-emerald-700 bg-white rounded-t-2xl shadow-sm"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            💳 Transaksi COD & QRIS ({transactions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={`px-5 py-3 font-bold text-xs sm:text-sm whitespace-nowrap border-b-2 transition-colors ${
              activeTab === "users"
                ? "border-emerald-600 text-emerald-700 bg-white rounded-t-2xl shadow-sm"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            👥 Mahasiswa Terdaftar ({users.length})
          </button>
        </div>

        {/* TAB 1: OVERVIEW (MENAMPILKAN SEMUA TABEL UTAMA) */}
        {activeTab === "overview" && (
          <div className="space-y-12">
            
            {/* TABEL 1: PENGAJUAN PAKET MAHASISWA & MITRA B2B */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-1">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Real-time Form /paket-mitra</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900">Pengajuan Paket Mahasiswa & Mitra B2B Terbaru</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Data dikirim langsung dari modal interaktif halaman /paket-mitra</p>
                </div>
                <span className="px-3.5 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs self-start">
                  Total: {packageInquiries.length} Pengajuan
                </span>
              </div>

              {packageInquiries.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-3">
                  <FileText className="w-10 h-10 text-slate-400 mx-auto" />
                  <p className="text-sm font-bold text-slate-700">Belum ada pengajuan paket tercatat.</p>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Kunjungi halaman <Link href="/paket-mitra" target="_blank" className="text-emerald-600 underline font-semibold">/paket-mitra</Link> dan lakukan simulasi pendaftaran paket untuk melihat data masuk di sini.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50/70">
                        <th className="py-3.5 px-4 rounded-l-xl">Waktu</th>
                        <th className="py-3.5 px-4">Nama / Usaha</th>
                        <th className="py-3.5 px-4">Paket Dipilih</th>
                        <th className="py-3.5 px-4">Kategori</th>
                        <th className="py-3.5 px-4">Kontak</th>
                        <th className="py-3.5 px-4 rounded-r-xl">Harga / Nilai</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                      {packageInquiries.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                            {new Date(item.createdAt).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </td>
                          <td className="py-3.5 px-4 font-bold text-slate-900">{item.applicantName}</td>
                          <td className="py-3.5 px-4 font-semibold text-emerald-700">{item.packageName}</td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                              item.category === "B2B" ? "bg-purple-100 text-purple-800" : "bg-emerald-100 text-emerald-800"
                            }`}>
                              {item.category}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 font-medium">{item.contact}</td>
                          <td className="py-3.5 px-4 font-extrabold text-slate-900">{item.priceLabel}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* TABEL 2: AKTIVITAS TRANSAKSI COD & QRIS TERBARU */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-1">
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Aktivitas Finansial</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900">Aktivitas Transaksi COD & QRIS Terbaru</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Rincian judul barang, pembeli, penjual, metode pembayaran, dan fee Rp3.000</p>
                </div>
                <span className="px-3.5 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs self-start">
                  Total: {transactions.length} Transaksi
                </span>
              </div>

              {transactions.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
                  <p className="text-sm font-bold text-slate-700">Belum ada transaksi tercatat di database.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50/70">
                        <th className="py-3.5 px-4 rounded-l-xl">Judul Barang</th>
                        <th className="py-3.5 px-4">Pembeli</th>
                        <th className="py-3.5 px-4">Penjual</th>
                        <th className="py-3.5 px-4">Metode</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4 rounded-r-xl">Fee Platform</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                      {transactions.slice(0, 10).map((tx) => (
                        <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3.5 px-4 font-bold text-slate-900">
                            {tx.listing.title}
                            <span className="block text-[11px] text-slate-400 font-normal">{tx.listing.courseCode}</span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-700 font-medium">{tx.buyer.name}</td>
                          <td className="py-3.5 px-4 text-slate-700 font-medium">{tx.seller.name}</td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                              tx.paymentMethod === "QRIS" ? "bg-blue-100 text-blue-800" : "bg-amber-100 text-amber-800"
                            }`}>
                              {tx.paymentMethod}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                              tx.status === "COMPLETED" ? "bg-emerald-100 text-emerald-800" : "bg-sky-100 text-sky-800"
                            }`}>
                              {tx.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-extrabold text-emerald-700">
                            {formatIDR(tx.platformFee)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* TABEL 3: MAHASISWA TERDAFTAR TERBARU */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-1">
                    <Users className="w-3.5 h-3.5" />
                    <span>Direktori Mahasiswa</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900">Mahasiswa Terdaftar Terbaru</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Nama, email kampus (.ac.id), fakultas, jurusan, dan waktu bergabung</p>
                </div>
                <span className="px-3.5 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs self-start">
                  Total: {users.length} Mahasiswa
                </span>
              </div>

              {users.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
                  <p className="text-sm font-bold text-slate-700">Belum ada mahasiswa terdaftar.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50/70">
                        <th className="py-3.5 px-4 rounded-l-xl">Nama Mahasiswa</th>
                        <th className="py-3.5 px-4">Email Kampus</th>
                        <th className="py-3.5 px-4">Fakultas / Jurusan</th>
                        <th className="py-3.5 px-4">Semester</th>
                        <th className="py-3.5 px-4 rounded-r-xl">Waktu Daftar</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                      {users.slice(0, 10).map((u) => (
                        <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3.5 px-4 font-bold text-slate-900">{u.name}</td>
                          <td className="py-3.5 px-4 text-slate-600">{u.email}</td>
                          <td className="py-3.5 px-4 text-slate-700">
                            {u.faculty}
                            <span className="block text-[11px] text-slate-400">{u.major}</span>
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-800">Sem {u.semester}</td>
                          <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                            {new Date(u.createdAt).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 2: ANALYTICS (TRAFIK & KONVERSI PASAR) */}
        {activeTab === "analytics" && (
          <div className="space-y-8 animate-in fade-in duration-200">
            
            {/* 3 Kartu Metrik Trafik */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                    <Eye className="w-6 h-6" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold">
                    Page Views
                  </span>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Kunjungan Halaman</span>
                  <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{stats.totalPageViews}</h3>
                  <p className="text-xs text-slate-500 mt-1">Akumulasi seluruh kunjungan publik</p>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                    <Globe className="w-6 h-6" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold">
                    Unique Visitors
                  </span>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pengunjung Unik</span>
                  <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{stats.uniqueVisitors}</h3>
                  <p className="text-xs text-slate-500 mt-1">Berdasarkan anonim visitor ID</p>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-emerald-300 ring-2 ring-emerald-500/10 shadow-sm flex flex-col justify-between space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-sm">
                    <UserCheck className="w-6 h-6" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                    Conversion Rate
                  </span>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tingkat Konversi Pendaftar</span>
                  <h3 className="text-3xl font-extrabold text-emerald-700 mt-1">{stats.conversionRate}%</h3>
                  <p className="text-xs text-slate-500 mt-1">Mahasiswa terdaftar / Pengunjung unik</p>
                </div>
              </div>
            </div>

            {/* Grafik Kunjungan 7 Hari Terakhir & Halaman Terpopuler */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Grafik Bar 7 Hari Terakhir */}
              <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-1">
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span>Statistik 7 Hari Terakhir</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900">Grafik Kunjungan Website Harian</h3>
                  <p className="text-xs text-slate-500">Tren trafik pengunjung dalam seminggu terakhir</p>
                </div>

                {dailyTraffic.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-xs">Belum ada data trafik harian.</div>
                ) : (
                  <div className="pt-6 pb-2">
                    {/* Visualisasi Bar Chart */}
                    <div className="h-56 flex items-end justify-between gap-2 sm:gap-4 border-b border-slate-100 pb-2">
                      {(() => {
                        const maxCount = Math.max(...dailyTraffic.map(d => d.count), 5);
                        return dailyTraffic.map((item, idx) => {
                          const heightPct = Math.max(Math.round((item.count / maxCount) * 100), 8);
                          return (
                            <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group relative">
                              {/* Tooltip */}
                              <div className="absolute -top-10 bg-slate-900 text-white text-[10px] py-1 px-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md z-10">
                                {item.count} kunjungan
                              </div>
                              <span className="text-[10px] font-bold text-slate-600 mb-1">{item.count}</span>
                              <div 
                                style={{ height: `${heightPct}%` }}
                                className="w-full max-w-[40px] bg-gradient-to-t from-emerald-700 to-emerald-500 rounded-t-xl transition-all duration-300 group-hover:from-emerald-800 group-hover:to-emerald-400 shadow-sm"
                              />
                            </div>
                          );
                        });
                      })()}
                    </div>

                    <div className="flex justify-between items-center pt-3 text-[11px] font-semibold text-slate-500 px-1">
                      {dailyTraffic.map((item, idx) => (
                        <div key={idx} className="text-center flex-1 truncate px-0.5">
                          {item.label}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Halaman Paling Ramai */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-1">
                    <Globe className="w-3.5 h-3.5" />
                    <span>Halaman Terpopuler</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900">Top 5 Halaman</h3>
                  <p className="text-xs text-slate-500">Destinasi favorit pengunjung</p>
                </div>

                {topPages.length === 0 ? (
                  <div className="text-center py-10 text-slate-400 text-xs">Belum ada data halaman dikunjungi.</div>
                ) : (
                  <div className="space-y-3.5 my-auto">
                    {topPages.map((page, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                        <div className="space-y-0.5 truncate pr-2">
                          <span className="block text-xs font-extrabold text-slate-900">{page.label}</span>
                          <span className="block text-[10px] text-slate-400 font-mono truncate">{page.path}</span>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs shrink-0">
                          {page.count} views
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

          </div>
        )}

        {/* TAB 3: INQUIRIES */}
        {activeTab === "inquiries" && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <h3 className="text-xl font-extrabold text-slate-900">Semua Pengajuan Paket Mahasiswa & Mitra B2B</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50/70">
                    <th className="py-3.5 px-4 rounded-l-xl">Waktu</th>
                    <th className="py-3.5 px-4">Nama / Usaha</th>
                    <th className="py-3.5 px-4">Paket Dipilih</th>
                    <th className="py-3.5 px-4">Kategori</th>
                    <th className="py-3.5 px-4">Kontak</th>
                    <th className="py-3.5 px-4">Catatan</th>
                    <th className="py-3.5 px-4 rounded-r-xl">Harga</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {packageInquiries.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                        {new Date(item.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">{item.applicantName}</td>
                      <td className="py-3.5 px-4 font-semibold text-emerald-700">{item.packageName}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          item.category === "B2B" ? "bg-purple-100 text-purple-800" : "bg-emerald-100 text-emerald-800"
                        }`}>
                          {item.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-medium">{item.contact}</td>
                      <td className="py-3.5 px-4 text-slate-500 text-xs">{item.notes || "-"}</td>
                      <td className="py-3.5 px-4 font-extrabold text-slate-900">{item.priceLabel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: TRANSACTIONS */}
        {activeTab === "transactions" && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <h3 className="text-xl font-extrabold text-slate-900">Semua Transaksi COD & QRIS</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50/70">
                    <th className="py-3.5 px-4 rounded-l-xl">Waktu</th>
                    <th className="py-3.5 px-4">Judul Barang</th>
                    <th className="py-3.5 px-4">Pembeli</th>
                    <th className="py-3.5 px-4">Penjual</th>
                    <th className="py-3.5 px-4">Metode</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 rounded-r-xl">Fee Platform</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                        {new Date(tx.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {tx.listing.title}
                        <span className="block text-[11px] text-slate-400 font-normal">{tx.listing.courseCode}</span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 font-medium">{tx.buyer.name}</td>
                      <td className="py-3.5 px-4 text-slate-700 font-medium">{tx.seller.name}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                          tx.paymentMethod === "QRIS" ? "bg-blue-100 text-blue-800" : "bg-amber-100 text-amber-800"
                        }`}>
                          {tx.paymentMethod}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          tx.status === "COMPLETED" ? "bg-emerald-100 text-emerald-800" : "bg-sky-100 text-sky-800"
                        }`}>
                          {tx.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-emerald-700">
                        {formatIDR(tx.platformFee)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: USERS */}
        {activeTab === "users" && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <h3 className="text-xl font-extrabold text-slate-900">Semua Mahasiswa Terdaftar</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50/70">
                    <th className="py-3.5 px-4 rounded-l-xl">Nama Mahasiswa</th>
                    <th className="py-3.5 px-4">Email Kampus</th>
                    <th className="py-3.5 px-4">Fakultas / Jurusan</th>
                    <th className="py-3.5 px-4">Semester</th>
                    <th className="py-3.5 px-4 rounded-r-xl">Waktu Daftar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-900">{u.name}</td>
                      <td className="py-3.5 px-4 text-slate-600">{u.email}</td>
                      <td className="py-3.5 px-4 text-slate-700">
                        {u.faculty}
                        <span className="block text-[11px] text-slate-400">{u.major}</span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800">Sem {u.semester}</td>
                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                        {new Date(u.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
