"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, CheckCircle2 } from "lucide-react";

interface TransactionActionsProps {
  transactionId: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  isBuyer: boolean;
  isSeller: boolean;
}

export function TransactionActions({
  transactionId,
  status,
  paymentMethod,
  paymentStatus,
  isBuyer,
  isSeller,
}: TransactionActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (status === "COMPLETED" || status === "CANCELLED") {
    return null;
  }

  const handleAction = async (action: string) => {
    setErrorMessage(null);

    try {
      const res = await fetch(`/api/transactions/${transactionId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.message || "Gagal memperbarui transaksi.");
        return;
      }

      startTransition(() => {
        router.refresh();
      });
    } catch (err: any) {
      console.error(err);
      setErrorMessage("Gagal terhubung ke server. Periksa koneksi internet Anda.");
    }
  };

  return (
    <div className="space-y-3 pt-2">
      {errorMessage && (
        <div className="p-3 bg-red-50 text-red-800 text-xs rounded-xl border border-red-200 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
          <div className="flex-1 font-medium">{errorMessage}</div>
        </div>
      )}

      {status === "PENDING_CONFIRMATION" && (
        <>
          {isSeller ? (
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleAction("ACCEPT")}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Setujui Jadwal & Ubah ke SCHEDULED
            </button>
          ) : (
            <div className="p-3.5 bg-blue-50 text-blue-900 text-xs font-bold rounded-xl border border-blue-200 text-center">
              ⏳ Menunggu penjual menyetujui jadwal COD.
            </div>
          )}
        </>
      )}

      {status === "SCHEDULED" && (
        <>
          {isBuyer && (
            <>
              {paymentMethod === "QRIS" && paymentStatus === "UNPAID" ? (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleAction("MARK_PAID")}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                  <CheckCircle2 className="w-4 h-4" />
                  Saya Sudah Transfer via QRIS
                </button>
              ) : paymentStatus === "PENDING_VERIFICATION" ? (
                <div className="p-3.5 bg-blue-50 text-blue-900 text-xs font-bold rounded-xl border border-blue-200 text-center space-y-1">
                  <p>⏳ Konfirmasi transfer terkirim.</p>
                  <p className="text-[11px] font-normal text-blue-700">Menunggu penjual mengecek saldo masuk & menyelesaikan transaksi.</p>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleAction("COMPLETE")}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                  Konfirmasi Selesai & Berhasil (COMPLETED)
                </button>
              )}
            </>
          )}

          {isSeller && (
            <div className="space-y-3">
              {paymentStatus === "PENDING_VERIFICATION" && (
                <div className="p-3.5 bg-amber-50 text-amber-900 text-xs font-bold rounded-xl border border-amber-300 space-y-1 animate-pulse">
                  <p>🔔 Pembeli menandai sudah transfer via QRIS!</p>
                  <p className="text-[11px] font-normal text-amber-800">Cek mutasi rekening/e-wallet masuk sebelum konfirmasi.</p>
                </div>
              )}

              <button
                type="button"
                disabled={isPending}
                onClick={() => handleAction("MARK_PAID")}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                <CheckCircle2 className="w-4 h-4" />
                Konfirmasi Sudah Bayar & Selesaikan Transaksi
              </button>
            </div>
          )}
        </>
      )}

      <button
        type="button"
        disabled={isPending}
        onClick={() => handleAction("CANCEL")}
        className="w-full py-2 bg-stone-100 hover:bg-red-50 text-stone-600 hover:text-red-700 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
        Batalkan Transaksi (CANCELLED)
      </button>
    </div>
  );
}
