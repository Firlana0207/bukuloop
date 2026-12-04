import React from "react";
import Link from "next/link";
import { BookOpen, ShieldCheck, MapPin, Sparkles, MessageCircle } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300 border-t border-stone-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold">
                <BookOpen className="w-5 h-5 stroke-[2.5]" />
              </div>
              <span className="font-extrabold text-2xl tracking-tight text-white">
                Buku<span className="text-emerald-400">Loop</span>
              </span>
            </div>
            <p className="text-stone-400 text-sm leading-relaxed max-w-md">
              Platform marketplace barang *preloved* tertutup khusus mahasiswa terverifikasi kampus. Hemat 50–75% untuk buku teks, diktat, kalkulator ilmiah, dan alat praktikum dengan transaksi tatap muka di Titik COD Aman Kampus.
            </p>
            <div className="flex items-center gap-2 pt-1 text-xs text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Tertutup khusus domain email @*.ac.id Indonesia</span>
            </div>
          </div>

          {/* Business Model & Transparency */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold tracking-wider uppercase text-white mb-4">
              Model Bisnis Transparan
            </h4>
            <ul className="space-y-2 text-xs text-stone-400">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                <span>
                  <strong className="text-stone-200">Biaya Layanan Flat:</strong> Hanya Rp3.000 per transaksi COD (tanpa ongkir).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                <span>
                  <strong className="text-stone-200">Highlight Listing:</strong> Fitur freemium agar produk tampil teratas di Kode MK.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400 mt-1.5 shrink-0" />
                <span>
                  <strong className="text-stone-200">Banner Partner:</strong> Iklan kontekstual toko buku & percetakan kampus.
                </span>
              </li>
            </ul>
          </div>

          {/* Quick Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold tracking-wider uppercase text-white mb-4">
              Navigasi Cepat
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/catalog" className="hover:text-emerald-400 transition-colors">
                  Katalog Kode Mata Kuliah
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-emerald-400 transition-colors">
                  Postingan Barang Dicari
                </Link>
              </li>
              <li>
                <Link href="/listings/create" className="hover:text-emerald-400 transition-colors">
                  Pasang Listing Jual
                </Link>
              </li>
              <li>
                <Link href="/transactions" className="hover:text-emerald-400 transition-colors">
                  Dasbor Transaksi COD
                </Link>
              </li>
            </ul>
          </div>

          {/* Hubungi Kami */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold tracking-wider uppercase text-white mb-4">
              Hubungi Kami
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="https://wa.me/6281326506706?text=Halo%20Tim%20BukuLoop,%20saya%20ingin%20bertanya%20seputar%20BukuLoop."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-zinc-300 hover:text-emerald-400 transition flex items-center gap-2.5"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>BukuLoop Admin</span>
                </a>
              </li>
              <li>
                <a
                  href="https://instagram.com/bukuloop"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-zinc-300 hover:text-emerald-400 transition flex items-center gap-2.5"
                >
                  <span className="w-4 h-4 flex items-center justify-center font-bold text-emerald-400 text-xs shrink-0">ig</span>
                  <span>@bukuloop</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>© 2026 BukuLoop Platform MVP. Dikembangkan khusus untuk komunitas mahasiswa Indonesia.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-500" />
              Titik COD Kampus UNDIP, UI, ITB, UB, UGM
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
