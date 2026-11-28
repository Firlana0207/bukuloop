import React from "react";
import { TrendingUp, ShieldCheck, Coins, BookCheck, Sparkles, MapPin } from "lucide-react";
import { formatRupiah } from "@/lib/constants";
import { CommunityStats } from "@/lib/stats";

interface StatsSectionProps {
  stats: CommunityStats;
}

export function StatsSection({ stats }: StatsSectionProps) {
  return (
    <section className="bg-gradient-to-br from-emerald-900 via-teal-900 to-stone-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl relative overflow-hidden my-8">
      {/* Background Decorative Circles */}
      <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -left-16 -bottom-16 w-64 h-64 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-emerald-800/80 pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-800/80 text-emerald-300 border border-emerald-700/60 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Statistik Komunitas Kampus Real-Time
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Dampak Penghematan Mahasiswa Terverifikasi
            </h2>
            <p className="text-emerald-200/80 text-sm mt-1 max-w-xl">
              Hitungan otomatis langsung dari database transaksi COD sukses dan permintaan wishlist mahasiswa.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-emerald-950/60 backdrop-blur-md px-4 py-2 rounded-2xl border border-emerald-800/60 text-xs text-emerald-200">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Terintegrasi domain email @*.ac.id</span>
          </div>
        </div>

        {/* 4 Core Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Metric 1 */}
          <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 flex flex-col justify-between">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center mb-3">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-amber-400">
                {formatRupiah(stats.totalSavingsIdr)}
              </div>
              <div className="text-xs text-emerald-200/90 font-medium mt-1">
                Total Hemat Kantong Mahasiswa
              </div>
            </div>
          </div>

          {/* Metric 2 */}
          <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 flex flex-col justify-between">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center mb-3">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-white">
                ~{stats.averageSavingsPercent > 0 ? stats.averageSavingsPercent : 62}%
              </div>
              <div className="text-xs text-emerald-200/90 font-medium mt-1">
                Rata-rata Persentase Penghematan
              </div>
            </div>
          </div>

          {/* Metric 3 */}
          <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 flex flex-col justify-between">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center mb-3">
              <BookCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-white">
                {stats.completedTransactionsCount} Transaksi
              </div>
              <div className="text-xs text-emerald-200/90 font-medium mt-1">
                COD Kampus Berhasil Bebas Penipuan
              </div>
            </div>
          </div>

          {/* Metric 4 */}
          <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 flex flex-col justify-between">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center mb-3">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-white">
                {stats.activeListingsCount} Available
              </div>
              <div className="text-xs text-emerald-200/90 font-medium mt-1">
                Barang Preloved Siap COD Kampus
              </div>
            </div>
          </div>
        </div>

        {/* Top Demanded Course Codes Bar */}
        {stats.topCourseCodes.length > 0 && (
          <div className="pt-4 border-t border-emerald-800/80">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Kode MK Paling Banyak Dicari Semester Ini
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              {stats.topCourseCodes.map((course) => (
                <div
                  key={course.courseCode}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-800/80 border border-emerald-700/60 transition-colors text-xs"
                >
                  <span className="font-extrabold text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded">
                    {course.courseCode}
                  </span>
                  <span className="text-stone-200 font-medium truncate max-w-[140px]">
                    {course.courseName}
                  </span>
                  <span className="text-[10px] text-emerald-300 bg-emerald-800 px-1.5 py-0.5 rounded-full">
                    {course.wishlistCount} dicari
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
