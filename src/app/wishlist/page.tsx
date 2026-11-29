"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { formatRupiah } from "@/lib/constants";
import { Heart, Search, User, AlertCircle, Loader2 } from "lucide-react";

interface Campus {
  id: string;
  name: string;
  shortName: string;
  city: string;
}

interface Requester {
  id: string;
  name: string;
  faculty: string;
  major: string;
  semester: number;
  isVerified: boolean;
}

interface ListingImage {
  id: string;
  url: string;
  angle: string;
}

interface Listing {
  id: string;
  title: string;
  price: number;
  courseCode: string;
  images: ListingImage[];
}

interface WishlistOffer {
  id: string;
  listingId: string;
  offeredPrice: number;
  message: string;
  status: string;
  listing: Listing;
  seller: {
    id: string;
    name: string;
    faculty: string;
    isVerified: boolean;
  };
}

interface WishlistRequestItem {
  id: string;
  title: string;
  courseCode: string;
  courseName: string;
  semester: number;
  maxBudget: number;
  preferredCodArea: string;
  notes?: string | null;
  status: string;
  createdAt: string;
  requesterId: string;
  requester: Requester;
  campus: Campus;
  offers: WishlistOffer[];
}

function WishlistClientView() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const status = searchParams.get("status") || "OPEN";
  const campusId = searchParams.get("campusId") || "";
  const q = searchParams.get("q") || "";

  const [wishlistRequests, setWishlistRequests] = useState<WishlistRequestItem[]>([]);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [userListings, setUserListings] = useState<Listing[]>([]);
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string } | null>(null);
  const [loading, setLoading] = useState(true);

  // Form submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    courseCode: "",
    title: "",
    courseName: "",
    semester: 1,
    maxBudget: "",
    campusId: "",
    preferredCodArea: "",
    notes: "",
  });

  // Offer form state per wishlist ID
  const [submittingOfferId, setSubmittingOfferId] = useState<string | null>(null);
  const [offerForm, setOfferForm] = useState<{ [key: string]: { listingId: string; offeredPrice: string; message: string } }>({});

  const fetchData = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      if (status) queryParams.set("status", status);
      if (campusId) queryParams.set("campusId", campusId);
      if (q) queryParams.set("q", q);

      const [wishRes, authRes, campRes] = await Promise.all([
        fetch(`/api/wishlist?${queryParams.toString()}`),
        fetch("/api/auth/me"),
        fetch("/api/campuses"),
      ]);

      const wishData = await wishRes.json();
      const authData = await authRes.json();
      const campData = await campRes.json();

      if (wishRes.ok) {
        setWishlistRequests(wishData.wishlistRequests || []);
      }
      if (authRes.ok && authData.user) {
        setCurrentUser(authData.user);
        // fetch user listings
        const listRes = await fetch("/api/listings?sellerId=" + authData.user.id);
        const listData = await listRes.json();
        if (listRes.ok) {
          const availableListings = (listData.listings || []).filter((l: any) => l.status === "AVAILABLE");
          setUserListings(availableListings);
        }
      }
      if (campRes.ok && campData.campuses) {
        setCampuses(campData.campuses);
        if (campData.campuses.length > 0 && !formData.campusId) {
          setFormData((prev) => ({ ...prev, campusId: campData.campuses[0].id }));
        }
      }
    } catch (err) {
      console.error("Failed to load wishlist data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [status, campusId, q]);

  const handleCreateWishlist = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          semester: Number(formData.semester),
          maxBudget: Number(formData.maxBudget),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Gagal menerbitkan wishlist.");
      }

      setSuccessMsg("Postingan barang dicari berhasil diterbitkan! 🚀");
      setFormData({
        courseCode: "",
        title: "",
        courseName: "",
        semester: 1,
        maxBudget: "",
        campusId: campuses[0]?.id || "",
        preferredCodArea: "",
        notes: "",
      });

      router.refresh();
      await fetchData();

      setTimeout(() => setSuccessMsg(null), 5000);
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendOffer = async (wishlistId: string, e: React.FormEvent) => {
    e.preventDefault();
    const offer = offerForm[wishlistId];
    if (!offer || !offer.listingId || !offer.offeredPrice) {
      alert("Pilih barang dan isi harga penawaran.");
      return;
    }

    setSubmittingOfferId(wishlistId);
    try {
      const res = await fetch(`/api/wishlist/${wishlistId}/offer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: offer.listingId,
          offeredPrice: Number(offer.offeredPrice),
          message: offer.message || "Halo, saya memiliki barang ini dan ingin menawarkannya.",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Gagal mengirim penawaran.");
      }

      alert("Penawaran barangmu berhasil dikirimkan ke mahasiswa pembuat wishlist!");
      setOfferForm((prev) => ({ ...prev, [wishlistId]: { listingId: "", offeredPrice: "", message: "" } }));
      await fetchData();
    } catch (err: any) {
      alert(err.message || "Terjadi kesalahan saat mengirim penawaran.");
    } finally {
      setSubmittingOfferId(null);
    }
  };

  return (
    <div className="space-y-8 w-full">
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-400 text-stone-950">
            <Heart className="w-3.5 h-3.5 fill-stone-950" />
            Reverse Marketplace (Buku Dicari)
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Wishlist Kebutuhan Mahasiswa & Penawaran Barang
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/80">
            Posting buku atau alat praktikum yang kamu cari. Kakak tingkat yang memiliki barang tersebut dapat langsung mengirimkan penawaran!
          </p>
        </div>

        {currentUser ? (
          <a
            href="#create-wishlist"
            className="px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs uppercase tracking-wider shadow-md shrink-0 transition-all"
          >
            + Post Kebutuhan Barang
          </a>
        ) : (
          <Link
            href="/login"
            className="px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs uppercase tracking-wider shadow-md shrink-0 transition-all"
          >
            Masuk untuk Posting Wishlist
          </Link>
        )}
      </div>

      <form
        method="GET"
        className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-stone-200 grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-stone-400" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Cari judul atau Kode MK dicari..."
            className="w-full pl-10 pr-4 py-2.5 bg-stone-50 text-xs sm:text-sm text-stone-900 rounded-xl border border-stone-200 focus:border-emerald-500 outline-none"
          />
        </div>

        <div>
          <select
            name="campusId"
            defaultValue={campusId}
            className="w-full px-3 py-2.5 bg-stone-50 text-xs sm:text-sm text-stone-900 rounded-xl border border-stone-200 focus:border-emerald-500 outline-none"
          >
            <option value="">Semua Kampus (.ac.id)</option>
            {campuses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.shortName})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <select
            name="status"
            defaultValue={status}
            className="w-full px-3 py-2.5 bg-stone-50 text-xs sm:text-sm text-stone-900 rounded-xl border border-stone-200 focus:border-emerald-500 outline-none"
          >
            <option value="OPEN">Status: Masih Dicari (OPEN)</option>
            <option value="FULFILLED">Status: Terpenuhi (FULFILLED)</option>
            <option value="ALL">Semua Status</option>
          </select>
          <button
            type="submit"
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shrink-0"
          >
            Filter
          </button>
        </div>
      </form>

      <div className="space-y-6">
        <h3 className="text-sm font-extrabold text-stone-700 uppercase tracking-wider">
          Daftar Kebutuhan Mahasiswa ({wishlistRequests.length})
        </h3>

        {loading ? (
          <div className="text-center py-20 text-stone-500">Memuat wishlist kebutuhan mahasiswa...</div>
        ) : wishlistRequests.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-stone-200">
            <Heart className="w-12 h-12 text-stone-300 mx-auto mb-3" />
            <h4 className="font-bold text-stone-800 text-base">Tidak ada postingan wishlist</h4>
            <p className="text-stone-500 text-xs mt-1">Jadilah yang pertama membuat postingan barang dicari.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {wishlistRequests.map((req) => (
              <div
                key={req.id}
                className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-lg text-xs font-black bg-stone-900 text-amber-400 font-mono tracking-wider">
                      MK: {req.courseCode}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                        req.status === "OPEN"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-stone-200 text-stone-700"
                      }`}
                    >
                      {req.status === "OPEN" ? "🟢 Masih Dicari" : "✅ Terpenuhi"}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-bold text-stone-900 text-base leading-snug mb-1">
                      {req.title}
                    </h4>
                    <p className="text-xs font-semibold text-stone-500">
                      {req.courseName} • Sem {req.semester}
                    </p>
                  </div>

                  {req.notes && (
                    <p className="text-xs text-stone-600 bg-stone-50 p-3 rounded-xl border border-stone-200">
                      &quot;{req.notes}&quot;
                    </p>
                  )}

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-stone-100">
                    <div>
                      <span className="text-stone-400 block text-[10px]">Estimasi Budget Max:</span>
                      <span className="font-black text-emerald-700 text-sm">
                        {formatRupiah(req.maxBudget)}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-stone-400 block text-[10px]">Area COD Pilihan:</span>
                      <span className="font-bold text-stone-800">
                        {req.preferredCodArea} ({req.campus?.shortName})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 text-xs text-stone-500">
                    <User className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{req.requester?.name}</span>
                    <span>•</span>
                    <span>{req.requester?.faculty}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-100 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-extrabold text-stone-700 uppercase tracking-wider">
                      Penawaran Barang ({req.offers?.length || 0})
                    </span>
                  </div>

                  {req.offers && req.offers.length > 0 && (
                    <div className="space-y-2">
                      {req.offers.map((offer) => (
                        <div
                          key={offer.id}
                          className="p-3 rounded-2xl bg-emerald-50/50 border border-emerald-200/60 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="space-y-0.5 truncate">
                            <p className="font-bold text-stone-900 truncate">
                              {offer.listing?.title}
                            </p>
                            <p className="text-emerald-700 font-extrabold">
                              {formatRupiah(offer.offeredPrice)} • Oleh {offer.seller?.name}
                            </p>
                          </div>
                          <Link
                            href={`/listings/${offer.listingId}`}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shrink-0"
                          >
                            Lihat
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}

                  {currentUser && currentUser.id !== req.requesterId && req.status === "OPEN" && (
                    <div className="pt-2">
                      {userListings.length === 0 ? (
                        <p className="text-xs text-stone-500 italic">
                          Kamu belum punya listing aktif untuk ditawarkan. <Link href="/listings/create" className="text-emerald-600 font-bold underline">Buat dulu</Link>
                        </p>
                      ) : (
                        <form
                          onSubmit={(e) => handleSendOffer(req.id, e)}
                          className="space-y-2 bg-stone-50 p-3 rounded-2xl border border-stone-200"
                        >
                          <span className="text-[11px] font-bold text-stone-700 block">
                            Kirim Penawaran Dari Barang Milikmu:
                          </span>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <select
                              value={offerForm[req.id]?.listingId || ""}
                              onChange={(e) => {
                                const selectedId = e.target.value;
                                const selectedListing = userListings.find((l) => l.id === selectedId);
                                setOfferForm((prev) => ({
                                  ...prev,
                                  [req.id]: {
                                    ...prev[req.id],
                                    listingId: selectedId,
                                    offeredPrice: selectedListing ? String(selectedListing.price) : prev[req.id]?.offeredPrice || "",
                                    message: prev[req.id]?.message || "",
                                  },
                                }));
                              }}
                              required
                              className="flex-1 px-3 py-2 bg-white text-xs text-stone-900 rounded-xl border border-stone-300 outline-none"
                            >
                              <option value="">Pilih Barang Milikmu</option>
                              {userListings.map((l) => (
                                <option key={l.id} value={l.id}>
                                  {l.courseCode} - {l.title} ({formatRupiah(l.price)})
                                </option>
                              ))}
                            </select>
                            <input
                              type="number"
                              value={offerForm[req.id]?.offeredPrice || ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                setOfferForm((prev) => ({
                                  ...prev,
                                  [req.id]: {
                                    ...prev[req.id],
                                    listingId: prev[req.id]?.listingId || "",
                                    offeredPrice: val,
                                    message: prev[req.id]?.message || "",
                                  },
                                }));
                              }}
                              required
                              placeholder="Harga (Rp)"
                              className="w-full sm:w-28 px-3 py-2 bg-white text-xs text-stone-900 rounded-xl border border-stone-300 outline-none"
                            />
                            <button
                              type="submit"
                              disabled={submittingOfferId === req.id}
                              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shrink-0 disabled:opacity-50 flex items-center justify-center gap-1"
                            >
                              {submittingOfferId === req.id && <Loader2 className="w-3 h-3 animate-spin" />}
                              Kirim
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {currentUser && (
        <div id="create-wishlist" className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-sm space-y-6">
          <div className="border-b border-stone-100 pb-4">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
              Reverse Marketplace
            </span>
            <h3 className="text-xl font-black text-stone-900">
              Posting Kebutuhan Barang (Wishlist)
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              Tidak menemukan buku yang kamu cari di katalog? Tuliskan di sini agar penjual dapat menawarkannya.
            </p>
          </div>

          {errorMsg && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-700 text-xs">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
              {successMsg}
            </div>
          )}

          <form onSubmit={handleCreateWishlist} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Kode Mata Kuliah *</label>
                <input
                  type="text"
                  value={formData.courseCode}
                  onChange={(e) => setFormData({ ...formData, courseCode: e.target.value })}
                  required
                  placeholder="misal: EKO101"
                  className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 outline-none uppercase font-mono font-bold"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-stone-700 mb-1">Judul Buku / Barang Dicari *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="misal: Dicari Buku Teks Ekonometrika Mankiw Bekas Layak Baca"
                  className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Nama Mata Kuliah *</label>
                <input
                  type="text"
                  value={formData.courseName}
                  onChange={(e) => setFormData({ ...formData, courseName: e.target.value })}
                  required
                  placeholder="misal: Ekonomi Mikro"
                  className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Semester *</label>
                <select
                  value={formData.semester}
                  onChange={(e) => setFormData({ ...formData, semester: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 outline-none"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Estimasi Max Budget (Rp) *</label>
                <input
                  type="number"
                  value={formData.maxBudget}
                  onChange={(e) => setFormData({ ...formData, maxBudget: e.target.value })}
                  required
                  placeholder="misal: 50000"
                  className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 outline-none font-bold text-emerald-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Kampus Asal *</label>
                <select
                  value={formData.campusId}
                  onChange={(e) => setFormData({ ...formData, campusId: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 outline-none"
                >
                  {campuses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.shortName})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Area / Titik COD Pilihan *</label>
                <input
                  type="text"
                  value={formData.preferredCodArea}
                  onChange={(e) => setFormData({ ...formData, preferredCodArea: e.target.value })}
                  required
                  placeholder="misal: Kantin Fakultas / Perpustakaan Pusat"
                  className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Catatan Tambahan (Opsional)</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={2}
                placeholder="misal: Diutamakan yang masih ada halaman catatan atau cover rapi"
                className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 outline-none"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Terbitkan Permintaan Wishlist 🚀
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function WishlistPage() {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50/50 text-stone-900">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Suspense fallback={<div className="py-20 text-center text-stone-500">Memuat wishlist kebutuhan mahasiswa...</div>}>
          <WishlistClientView />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
