import React, { Suspense } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CheckCircle2 } from "lucide-react";

interface LoginPageProps {
  searchParams: Promise<{ registered?: string }>;
}

async function LoginContent({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const isRegistered = params.registered === "true";

  return (
    <div className="bg-white rounded-3xl p-8 border border-stone-200 shadow-sm space-y-6 w-full">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-black text-stone-900">Masuk ke BukuLoop</h1>
        <p className="text-xs text-stone-500">
          Gunakan email kampus terverifikasi (<code className="text-emerald-700 font-mono">@*.ac.id</code>) atau login demo penguji.
        </p>
      </div>

      {isRegistered && (
        <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl border border-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>Pendaftaran berhasil! Silakan masuk menggunakan akunmu.</span>
        </div>
      )}

      <form action="/api/auth/login" method="POST" className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-stone-700 mb-1">Email Kampus (.ac.id) *</label>
          <input
            type="email"
            name="email"
            required
            placeholder="nama@students.undip.ac.id"
            className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-stone-700 mb-1">Password *</label>
          <input
            type="password"
            name="password"
            required
            placeholder="••••••••"
            className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none"
          />
        </div>

        <button
          type="submit"
          className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition-all"
        >
          Masuk (Login) 🚀
        </button>
      </form>

      <div className="pt-4 border-t border-stone-100 text-center text-xs">
        <p className="text-stone-500">
          Belum punya akun kampus?{" "}
          <Link href="/register" className="text-emerald-700 font-bold hover:underline">
            Daftar (.ac.id)
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
      <Navbar />
      <main className="flex-1 max-w-md mx-auto px-4 py-16 w-full flex flex-col justify-center">
        <Suspense fallback={<div className="py-10 text-center text-stone-500">Memuat halaman masuk...</div>}>
          <LoginContent searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
