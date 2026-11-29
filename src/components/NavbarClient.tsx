"use client";

import React, { useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { BookOpen, Plus, Menu, X, LogOut, Loader2 } from "lucide-react";

interface NavbarClientProps {
  user: any;
}

export function NavbarClient({ user }: NavbarClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
      });
      if (res.ok) {
        startTransition(() => {
          router.push("/login");
          router.refresh();
        });
      }
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  return (
    <header className="sticky top-0 z-50 h-16 bg-white/90 backdrop-blur-md border-b border-slate-100 flex items-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between">
        {/* Left: Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-105 shrink-0">
            <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-slate-950 text-sm sm:text-base tracking-tight leading-none">
              BukuLoop
            </span>
            <span className="hidden sm:block text-[10px] font-medium text-slate-400 tracking-wider uppercase">
              Campus Preloved
            </span>
          </div>
        </Link>

        {/* Center: Clean Nav Links (Desktop) */}
        <nav className="hidden md:flex items-center gap-7">
          <Link
            href="/catalog"
            className={`text-sm font-semibold transition-colors ${
              pathname === "/catalog"
                ? "text-emerald-600 font-bold"
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            Katalog MK
          </Link>
          <Link
            href="/wishlist"
            className={`text-sm font-semibold transition-colors ${
              pathname === "/wishlist"
                ? "text-emerald-600 font-bold"
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            Barang Dicari
          </Link>
          <Link
            href="/transactions"
            className={`text-sm font-semibold transition-colors ${
              pathname === "/transactions" || pathname.startsWith("/transactions/")
                ? "text-emerald-600 font-bold"
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            Transaksi Saya
          </Link>
          <Link
            href="/paket-mitra"
            className={`text-sm font-semibold transition-colors flex items-center gap-1 ${
              pathname === "/paket-mitra"
                ? "text-emerald-600 font-bold"
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            <span>Paket & Mitra</span>
            <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase tracking-wider">
              B2B
            </span>
          </Link>
          <Link
            href="/#how-it-works"
            className="text-sm font-semibold text-slate-600 hover:text-slate-950 transition-colors"
          >
            Cara Kerja
          </Link>
        </nav>

        {/* Right: User Demo & CTA */}
        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-semibold text-slate-800 truncate max-w-[110px]">
                  {user.name}
                </span>
                <span className="text-slate-400 font-mono">({user.campus?.shortName || "UI"})</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isPending}
                title="Keluar (Logout)"
                className="p-2 rounded-xl text-stone-500 hover:text-red-600 hover:bg-red-50 border border-stone-200 transition-colors flex items-center justify-center disabled:opacity-50"
              >
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden sm:inline-block text-xs font-semibold text-slate-600 hover:text-slate-950 px-3 py-2 transition-colors"
            >
              Masuk
            </Link>
          )}

          <Link
            href="/listings/create"
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-all whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Jual Barang</span>
            <span className="sm:hidden">Jual</span>
          </Link>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="absolute top-16 left-0 right-0 bg-white border-b border-slate-200 shadow-xl p-6 space-y-4 md:hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          {user && (
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs mb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <div>
                <p className="font-bold text-slate-900">{user.name}</p>
                <p className="text-[11px] text-slate-500">{user.campus?.name} • Semester {user.semester}</p>
              </div>
            </div>
          )}

          <nav className="flex flex-col space-y-3">
            <Link
              href="/catalog"
              onClick={() => setMobileMenuOpen(false)}
              className={`text-sm font-bold py-1.5 border-b border-slate-100 flex items-center justify-between ${
                pathname === "/catalog" ? "text-emerald-600" : "text-slate-800 hover:text-emerald-700"
              }`}
            >
              <span>📚 Katalog MK (Mata Kuliah)</span>
              {pathname === "/catalog" && <span className="w-2 h-2 rounded-full bg-emerald-600" />}
            </Link>
            <Link
              href="/wishlist"
              onClick={() => setMobileMenuOpen(false)}
              className={`text-sm font-bold py-1.5 border-b border-slate-100 flex items-center justify-between ${
                pathname === "/wishlist" ? "text-emerald-600" : "text-slate-800 hover:text-emerald-700"
              }`}
            >
              <span>🔍 Barang Dicari (Wishlist)</span>
              {pathname === "/wishlist" && <span className="w-2 h-2 rounded-full bg-emerald-600" />}
            </Link>
            <Link
              href="/transactions"
              onClick={() => setMobileMenuOpen(false)}
              className={`text-sm font-bold py-1.5 border-b border-slate-100 flex items-center justify-between ${
                pathname === "/transactions" ? "text-emerald-600" : "text-slate-800 hover:text-emerald-700"
              }`}
            >
              <span>📦 Transaksi Saya</span>
              {pathname === "/transactions" && <span className="w-2 h-2 rounded-full bg-emerald-600" />}
            </Link>
            <Link
              href="/paket-mitra"
              onClick={() => setMobileMenuOpen(false)}
              className={`text-sm font-bold py-1.5 border-b border-slate-100 flex items-center justify-between ${
                pathname === "/paket-mitra" ? "text-emerald-600" : "text-slate-800 hover:text-emerald-700"
              }`}
            >
              <span className="flex items-center gap-2">
                <span>⭐ Paket & Mitra (B2C & B2B)</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase">
                  Baru
                </span>
              </span>
              {pathname === "/paket-mitra" && <span className="w-2 h-2 rounded-full bg-emerald-600" />}
            </Link>
            <Link
              href="/#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-bold text-slate-800 hover:text-emerald-700 py-1.5 border-b border-slate-100"
            >
              ⚡ Cara Kerja COD Kampus
            </Link>
          </nav>

          {user ? (
            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                disabled={isPending}
                className="w-full py-2.5 px-4 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-bold text-center text-xs border border-red-200 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
                Keluar (Logout)
              </button>
            </div>
          ) : (
            <div className="pt-2">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full block py-2.5 px-4 rounded-xl bg-slate-900 text-white font-bold text-center text-xs shadow-sm"
              >
                Masuk / Akun Kampus (.ac.id)
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
