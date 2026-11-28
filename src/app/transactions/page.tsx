import React, { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { TransactionsList } from "@/components/TransactionsList";
import { Receipt } from "lucide-react";

async function TransactionsContent() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <Receipt className="w-16 h-16 text-stone-300 mx-auto" />
        <h1 className="text-2xl font-black">Kamu Belum Masuk (Login)</h1>
        <p className="text-stone-500 text-xs">
          Masuk dengan akun demo atau email kampus (.ac.id) untuk melihat daftar transaksi COD dan status pembayaran platform fee Rp3.000.
        </p>
        <div className="flex justify-center gap-3 pt-4">
          <Link
            href="/login"
            className="px-6 py-2.5 bg-emerald-600 text-white font-bold text-xs rounded-xl"
          >
            Masuk Sekarang
          </Link>
        </div>
      </div>
    );
  }

  const transactions = await prisma.transaction.findMany({
    where: {
      OR: [{ buyerId: user.id }, { sellerId: user.id }],
    },
    orderBy: { createdAt: "desc" },
    include: {
      listing: {
        include: {
          images: { orderBy: { sortOrder: "asc" } },
        },
      },
      buyer: {
        select: { id: true, name: true, faculty: true, major: true, isVerified: true },
      },
      seller: {
        select: { id: true, name: true, faculty: true, isVerified: true },
      },
      codPoint: true,
    },
  });

  return (
    <div className="space-y-8 w-full">
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-md">
        <div className="max-w-2xl space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-800 text-emerald-200">
            <Receipt className="w-3.5 h-3.5" />
            Dasbor Transaksi COD Kampus
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Riwayat & Alur Status Transaksi (Fee Rp3.000)
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/80">
            Kelola konfirmasi jadwal pertemuan tatap muka di Titik COD Kampus bersama pembeli/penjual.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <h3 className="text-sm font-extrabold text-stone-700 uppercase tracking-wider">
          Daftar Transaksi Saya ({transactions.length})
        </h3>

        <TransactionsList user={user} transactions={transactions} />
      </div>
    </div>
  );
}

export default function TransactionsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50/50 text-stone-900">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Suspense fallback={<div className="py-20 text-center text-stone-500">Memuat dasbor transaksi...</div>}>
          <TransactionsContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
