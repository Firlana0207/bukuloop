"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AlertCircle, Loader2 } from "lucide-react";

interface CampusOption {
  id: string;
  name: string;
  shortName: string;
}

export default function RegisterPage({
  campuses = [],
}: {
  campuses?: CampusOption[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    campusId: campuses[0]?.id || "",
    faculty: "",
    major: "",
    semester: "3",
    whatsapp: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          semester: parseInt(formData.semester, 10) || 3,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.message || "Terjadi kesalahan saat registrasi.");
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
      <main className="flex-1 max-w-lg mx-auto px-4 py-16 w-full flex flex-col justify-center">
        <div className="bg-white rounded-3xl p-8 border border-stone-200 shadow-sm space-y-6 w-full">
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-black text-stone-900">
              Daftar Mahasiswa Terverifikasi
            </h1>
            <p className="text-xs text-stone-500">
              Bergabung dengan marketplace tertutup khusus domain email kampus{" "}
              <code className="text-emerald-700 font-mono">@*.ac.id</code>.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3.5 bg-red-50 text-red-800 text-xs rounded-xl border border-red-200 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
              <div className="flex-1 font-medium">{errorMessage}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Nama Lengkap Mahasiswa *
              </label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="misal: Salsabila Putri"
                className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Email Kampus Resmi (.ac.id) *
              </label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="nama@students.ui.ac.id atau @student.itb.ac.id"
                className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none font-mono"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  placeholder="Min 6 karakter"
                  className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Kampus Asal *
                </label>
                <select
                  name="campusId"
                  required
                  value={formData.campusId}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none"
                >
                  <option value="" disabled>
                    Pilih Kampus...
                  </option>
                  {campuses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.shortName})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Fakultas *
                </label>
                <input
                  type="text"
                  name="faculty"
                  required
                  value={formData.faculty}
                  onChange={handleChange}
                  placeholder="misal: FSM / FT"
                  className="w-full px-3 py-2 bg-stone-50 text-xs rounded-xl border border-stone-300 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Program Studi *
                </label>
                <input
                  type="text"
                  name="major"
                  required
                  value={formData.major}
                  onChange={handleChange}
                  placeholder="misal: Informatika"
                  className="w-full px-3 py-2 bg-stone-50 text-xs rounded-xl border border-stone-300 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Semester *
                </label>
                <select
                  name="semester"
                  value={formData.semester}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-stone-50 text-xs rounded-xl border border-stone-300 outline-none"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>
                      Sem {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                No. WhatsApp (Opsional)
              </label>
              <input
                type="text"
                name="whatsapp"
                value={formData.whatsapp}
                onChange={handleChange}
                placeholder="08123456789"
                className="w-full px-3.5 py-2 bg-stone-50 text-xs rounded-xl border border-stone-300 outline-none font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition-all mt-2 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Daftar Akun Mahasiswa (.ac.id) 🎓
            </button>
          </form>

          <div className="pt-4 border-t border-stone-100 text-center text-xs">
            <p className="text-stone-500">
              Sudah punya akun?{" "}
              <Link
                href="/login"
                className="text-emerald-700 font-bold hover:underline"
              >
                Masuk di sini
              </Link>
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
