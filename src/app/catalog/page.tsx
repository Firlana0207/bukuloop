import React, { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CATEGORIES, CONDITIONS } from "@/lib/constants";
import { Search, Filter, BookOpen, SlidersHorizontal, RefreshCw } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ListingCard } from "@/components/ListingCard";

interface CatalogPageProps {
  searchParams?: Promise<{
    q?: string;
    campusId?: string;
    category?: string;
    condition?: string;
    semester?: string;
    sort?: string;
  }>;
}

async function CatalogContent({ searchParams }: { searchParams: CatalogPageProps["searchParams"] }) {
  const params = searchParams ? await searchParams : {};
  const q = params.q || "";
  const campusId = params.campusId || "";
  const category = params.category || "";
  const condition = params.condition || "";
  const semester = params.semester || "";
  const sort = params.sort || "latest";

  const where: any = {
    status: "AVAILABLE",
  };

  if (campusId) {
    where.campusId = campusId;
  }
  if (category) {
    where.category = category;
  }
  if (condition) {
    where.condition = condition;
  }
  if (semester) {
    where.semester = parseInt(semester);
  }
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { courseCode: { contains: q } },
      { courseName: { contains: q } },
      { authorOrPublisher: { contains: q } },
    ];
  }

  let orderBy: any = { createdAt: "desc" };
  if (sort === "price-asc") {
    orderBy = { price: "asc" };
  } else if (sort === "price-desc") {
    orderBy = { price: "desc" };
  } else if (sort === "popular") {
    orderBy = { isHighlighted: "desc" };
  }

  const [listings, campuses] = await Promise.all([
    prisma.listing.findMany({
      where,
      orderBy: [{ isHighlighted: "desc" }, orderBy],
      include: {
        seller: {
          select: { id: true, name: true, isVerified: true, faculty: true },
        },
        campus: { select: { id: true, name: true, shortName: true } },
        codPoint: { select: { id: true, name: true, area: true } },
        images: { orderBy: { sortOrder: "asc" } },
      },
    }),
    prisma.campus.findMany({
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-8 w-full">
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-md">
        <div className="max-w-2xl space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-800 text-emerald-200">
            <BookOpen className="w-3.5 h-3.5" />
            Katalog Preloved Kampus Terverifikasi
          </span>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Cari Berdasarkan Kode Mata Kuliah & Kampus
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/80">
            Temukan buku teks wajib, diktat, dan alat praktikum dari mahasiswa tingkat atas di kampusmu.
          </p>
        </div>
      </div>

      <form
        method="GET"
        className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-stone-200 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-stone-400" />
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Cari Kode MK (mis. EKO101), judul buku, pengarang..."
              className="w-full pl-10 pr-4 py-2.5 bg-stone-50 hover:bg-stone-100/80 focus:bg-white text-sm text-stone-900 rounded-xl border border-stone-200 focus:border-emerald-500 outline-none transition-all"
            />
          </div>

          <div>
            <select
              name="campusId"
              defaultValue={campusId}
              className="w-full px-3 py-2.5 bg-stone-50 hover:bg-stone-100/80 focus:bg-white text-sm text-stone-900 rounded-xl border border-stone-200 focus:border-emerald-500 outline-none transition-all"
            >
              <option value="">Semua Kampus (.ac.id)</option>
              {campuses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.shortName})
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              name="sort"
              defaultValue={sort}
              className="w-full px-3 py-2.5 bg-stone-50 hover:bg-stone-100/80 focus:bg-white text-sm text-stone-900 rounded-xl border border-stone-200 focus:border-emerald-500 outline-none transition-all"
            >
              <option value="latest">Terbaru Diunggah</option>
              <option value="popular">Listing Unggulan (Highlighted)</option>
              <option value="price-asc">Harga Terendah</option>
              <option value="price-desc">Harga Tertinggi</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-stone-100">
          <div>
            <label className="block text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-1">
              Kategori Barang
            </label>
            <select
              name="category"
              defaultValue={category}
              className="w-full px-3 py-2 bg-stone-50 text-xs text-stone-900 rounded-lg border border-stone-200 focus:border-emerald-500 outline-none"
            >
              <option value="">Semua Kategori</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-1">
              Kondisi Fisik
            </label>
            <select
              name="condition"
              defaultValue={condition}
              className="w-full px-3 py-2 bg-stone-50 text-xs text-stone-900 rounded-lg border border-stone-200 focus:border-emerald-500 outline-none"
            >
              <option value="">Semua Kondisi</option>
              {CONDITIONS.map((cond) => (
                <option key={cond.value} value={cond.value}>
                  {cond.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-1">
              Semester Kuliah
            </label>
            <select
              name="semester"
              defaultValue={semester}
              className="w-full px-3 py-2 bg-stone-50 text-xs text-stone-900 rounded-lg border border-stone-200 focus:border-emerald-500 outline-none"
            >
              <option value="">Semua Semester (1-8)</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <option key={sem} value={sem}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="text-xs text-stone-500 font-medium">
            Menemukan <strong className="text-stone-900">{listings.length}</strong> barang preloved.
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/catalog"
              className="px-3 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-xl transition-colors flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset Filter
            </a>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
            >
              Terapkan Filter
            </button>
          </div>
        </div>
      </form>

      {listings.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-stone-200">
          <BookOpen className="w-12 h-12 text-stone-300 mx-auto mb-3" />
          <h3 className="font-bold text-stone-800 text-base">Tidak ada listing yang cocok</h3>
          <p className="text-stone-500 text-xs mt-1">
            Coba ubah kata kunci pencarian atau reset filter kategori.
          </p>
          <a
            href="/catalog"
            className="inline-block mt-4 px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl"
          >
            Reset Filter Katalog
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CatalogPage({ searchParams }: CatalogPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50/50 text-stone-900">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Suspense fallback={<div className="py-20 text-center text-stone-500">Memuat katalog preloved...</div>}>
          <CatalogContent searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
