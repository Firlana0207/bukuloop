import React from "react";
import Link from "next/link";
import { SafeImage } from "./SafeImage";
import { formatRupiah } from "@/lib/constants";

interface TransactionsContentProps {
  user: any;
  transactions: any[];
}

export function TransactionsList({ user, transactions }: TransactionsContentProps) {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-3xl border border-stone-200 shadow-xs">
        <h4 className="font-bold text-stone-800 text-base">Belum ada riwayat transaksi</h4>
        <p className="text-stone-500 text-xs mt-1">
          Mulai pilih buku di katalog dan jadwalkan pertemuan COD.
        </p>
        <Link
          href="/catalog"
          className="inline-block mt-4 px-5 py-2.5 bg-emerald-600 text-white font-bold text-xs rounded-xl"
        >
          Jelajahi Katalog MK
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {transactions.map((tx) => {
        const isBuyer = tx.buyerId === user.id;
        const otherUser = isBuyer ? tx.seller : tx.buyer;
        const frontImage =
          tx.listing.images.find((img: { angle: string; url: string }) => img.angle === "FRONT")?.url ||
          tx.listing.images[0]?.url ||
          "";

        return (
          <div
            key={tx.id}
            className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
          >
            <div className="flex items-start gap-4">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-stone-100 overflow-hidden shrink-0 border border-stone-200">
                <SafeImage
                  src={frontImage}
                  alt={tx.listing.title}
                  courseCode={tx.listing.courseCode}
                  title={tx.listing.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-md text-[11px] font-black bg-stone-900 text-emerald-400">
                    MK: {tx.listing.courseCode}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                      tx.status === "COMPLETED"
                        ? "bg-emerald-100 text-emerald-800"
                        : tx.status === "SCHEDULED"
                        ? "bg-amber-100 text-amber-900"
                        : tx.status === "PENDING_CONFIRMATION"
                        ? "bg-blue-100 text-blue-900"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    Status: {tx.status}
                  </span>
                </div>

                <h4 className="font-bold text-stone-900 text-base leading-snug">
                  {tx.listing.title}
                </h4>

                <div className="text-xs text-stone-600 flex items-center gap-3 flex-wrap pt-1">
                  <span className="font-extrabold text-emerald-700">
                    Harga: {formatRupiah(tx.totalAmount)}
                  </span>
                  <span className="text-stone-300">•</span>
                  <span>
                    Peranmu: <strong className="text-stone-900">{isBuyer ? "👑 Pembeli" : "📦 Penjual"}</strong>
                  </span>
                  <span className="text-stone-300">•</span>
                  <span>
                    Lawan Transaksi: <strong className="text-stone-900">{otherUser.name}</strong> ({otherUser.faculty})
                  </span>
                </div>

                <div className="text-xs text-stone-500 flex items-center gap-2 pt-1">
                  <span>
                    Titik COD: <strong>{tx.codPoint.name}</strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto shrink-0 pt-4 md:pt-0 border-t md:border-t-0 border-stone-100">
              <div className="text-right hidden md:block">
                <span className="text-[10px] text-stone-400 block">Biaya Platform COD:</span>
                <span className="text-xs font-bold text-stone-700">{formatRupiah(tx.platformFee)} (Flat)</span>
              </div>

              <Link
                href={`/transactions/${tx.id}`}
                className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm text-center transition-all"
              >
                Detail Transaksi
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}
