"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ListingCard } from "@/components/ListingCard";
import { CATEGORIES, CONDITIONS } from "@/lib/constants";
import { Search, BookOpen, RefreshCw } from "lucide-react";

interface CampusData {
  id: string;
  name: string;
  shortName: string;
}

interface ListingData {
  id: string;
  title: string;
  courseCode: string;
  category: string;
  price: number;
  originalPrice: number;
  condition: string;
  isHighlighted: boolean;
  campus: {
    name: string;
    shortName: string;
  };
  codPoint: {
    name: string;
    area?: string | null;
  };
  seller: {
    name: string;
    isVerified: boolean;
    faculty: string;
  };
  images: Array<{
    url: string;
    angle: string;
  }>;
}

export function CatalogClient() {
  const searchParams = useSearchParams();
  const highlightedItemId = searchParams.get("item");

  const [listings, setListings] = useState<ListingData[]>([]);
  const [campuses, setCampuses] = useState<CampusData[]>([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [campusId, setCampusId] = useState(searchParams.get("campusId") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [condition, setCondition] = useState(searchParams.get("condition") || "");
  const [semester, setSemester] = useState(searchParams.get("semester") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "latest");

  useEffect(() => {
    fetchCampuses();
    fetchListings();
  }, [searchParams]);

  const fetchCampuses = async () => {
    try {
      const res = await fetch("/api/campuses");
      const data = await res.json();
      if (res.ok && data.campuses) {
        setCampuses(data.campuses);
      }
    } catch {
      console.error("Failed to fetch campuses");
    }
  };

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (campusId) params.set("campusId", campusId);
      if (category) params.set("category", category);
      if (condition) params.set("condition", condition);
      if (semester) params.set("semester", semester);
      if (sort) params.set("sort", sort);

      const res = await fetch(`/api/listings?${params.toString()}`);
      const data = await res.json();
      if (res.ok && data.listings) {
        setListings(data.listings);
      }
    } catch {
      console.error("Failed to fetch listings");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchListings();
  };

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
        onSubmit={handleFilterSubmit}
        className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-stone-200 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-stone-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari Kode MK (mis. EKO101), judul buku, pengarang..."
              className="w-full pl-10 pr-4 py-2.5 bg-stone-50 hover:bg-stone-100/80 focus:bg-white text-sm text-stone-900 rounded-xl border border-stone-200 focus:border-emerald-500 outline-none transition-all"
            />
          </div>

          <div>
            <select
              value={campusId}
              onChange={(e) => setCampusId(e.target.value)}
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
              value={sort}
              onChange={(e) => setSort(e.target.value)}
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
              value={category}
              onChange={(e) => setCategory(e.target.value)}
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
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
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
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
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
            <button
              type="button"
              onClick={() => {
                setQ("");
                setCampusId("");
                setCategory("");
                setCondition("");
                setSemester("");
                setSort("latest");
              }}
              className="px-3 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-xl transition-colors flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset Filter
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
            >
              Terapkan Filter
            </button>
          </div>
        </div>
      </form>

      {loading ? (
        <div className="text-center py-20 text-stone-500">Memuat katalog preloved...</div>
      ) : listings.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-stone-200">
          <BookOpen className="w-12 h-12 text-stone-300 mx-auto mb-3" />
          <h3 className="font-bold text-stone-800 text-base">Tidak ada listing yang cocok</h3>
          <p className="text-stone-500 text-xs mt-1">
            Coba ubah kata kunci pencarian atau reset filter kategori.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {listings.map((listing) => {
            const isHighlightedItem = highlightedItemId === listing.id;
            return (
              <div
                key={listing.id}
                id={`item-${listing.id}`}
                className={
                  isHighlightedItem
                    ? "ring-4 ring-emerald-500 rounded-2xl shadow-xl transition-all duration-500 animate-pulse"
                    : ""
                }
              >
                <ListingCard listing={listing} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
