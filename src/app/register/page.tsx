import React, { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ShieldCheck } from "lucide-react";

async function RegisterContent() {
  const campuses = await prisma.campus.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <div className="bg-white rounded-3xl p-8 border border-stone-200 shadow-sm space-y-6 w-full">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-black text-stone-900">Daftar Mahasiswa Terverifikasi</h1>
        <p className="text-xs text-stone-500">
          Bergabung dengan marketplace tertutup khusus domain email kampus <code className="text-emerald-700 font-mono">@*.ac.id</code>.
        </p>
      </div>

      <form action="/api/auth/register" method="POST" className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-stone-700 mb-1">Nama Lengkap Mahasiswa *</label>
          <input
            type="text"
            name="name"
            required
            placeholder="misal: Salsabila Putri"
            className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-stone-700 mb-1">Email Kampus Resmi (.ac.id) *</label>
          <input
            type="email"
            name="email"
            required
            placeholder="nama@students.ui.ac.id atau @student.itb.ac.id"
            className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none font-mono"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Password *</label>
            <input
              type="password"
              name="password"
              required
              placeholder="Min 6 karakter"
              className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Kampus Asal *</label>
            <select
              name="campusId"
              required
              className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none"
            >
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
            <label className="block text-xs font-bold text-stone-700 mb-1">Fakultas *</label>
            <input
              type="text"
              name="faculty"
              required
              placeholder="misal: FSM / FT"
              className="w-full px-3 py-2 bg-stone-50 text-xs rounded-xl border border-stone-300 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Program Studi *</label>
            <input
              type="text"
              name="major"
              required
              placeholder="misal: Informatika"
              className="w-full px-3 py-2 bg-stone-50 text-xs rounded-xl border border-stone-300 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Semester *</label>
            <select
              name="semester"
              defaultValue="3"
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

        <button
          type="submit"
          className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition-all mt-2"
        >
          Daftar Akun Mahasiswa (.ac.id) 🎓
        </button>
      </form>

      <div className="pt-4 border-t border-stone-100 text-center text-xs">
        <p className="text-stone-500">
          Sudah punya akun?{" "}
          <Link href="/login" className="text-emerald-700 font-bold hover:underline">
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
      <Navbar />
      <main className="flex-1 max-w-lg mx-auto px-4 py-16 w-full flex flex-col justify-center">
        <Suspense fallback={<div className="py-10 text-center text-stone-500">Memuat formulir pendaftaran...</div>}>
          <RegisterContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
