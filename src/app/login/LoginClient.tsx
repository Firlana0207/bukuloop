"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export default function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isRegistered = searchParams.get("registered") === "true";

  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.message || "Gagal masuk. Periksa kembali email dan password.");
        return;
      }

      startTransition(() => {
        router.push("/");
        router.refresh();
      });
    } catch (err: any) {
      console.error(err);
      setErrorMessage("Gagal terhubung ke server. Periksa koneksi internet Anda.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
      <Navbar />
      <main className="flex-1 max-w-md mx-auto px-4 py-16 w-full flex flex-col justify-center">
        <div className="bg-white rounded-3xl p-8 border border-stone-200 shadow-sm space-y-6 w-full">
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-black text-stone-900">Masuk ke BukuLoop</h1>
            <p className="text-xs text-stone-500">
              Gunakan email kampus terverifikasi (<code className="text-emerald-700 font-mono">@*.ac.id</code>) atau akun terdaftar.
            </p>
          </div>

          {isRegistered && (
            <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl border border-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>Pendaftaran berhasil! Silakan masuk menggunakan akunmu.</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3.5 bg-red-50 text-red-800 text-xs rounded-xl border border-red-200 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
              <div className="flex-1 font-medium">{errorMessage}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Email Kampus (.ac.id) *
              </label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="nama@students.undip.ac.id"
                className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Password *
              </label>
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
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
      </main>
      <Footer />
    </div>
  );
}
