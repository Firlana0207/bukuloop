"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ImageUploadPreset } from "@/components/ImageUploadPreset";
import { CATEGORIES, CONDITIONS } from "@/lib/constants";
import { Sparkles, AlertCircle, QrCode, Upload, Trash2 } from "lucide-react";

interface CampusData {
  id: string;
  name: string;
  shortName: string;
  codPoints: Array<{
    id: string;
    name: string;
    area?: string;
  }>;
}

export function CreateListingForm() {
  const router = useRouter();
  const [campuses, setCampuses] = useState<CampusData[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    category: "TEXTBOOK",
    courseCode: "",
    courseName: "",
    semester: 1,
    authorOrPublisher: "",
    condition: "LIKE_NEW",
    conditionNote: "",
    originalPrice: "",
    price: "",
    campusId: "",
    codPointId: "",
    isHighlighted: false,
    qrisImage: "",
    images: {
      FRONT: "/images/presets/ekonomi-front.svg",
      BACK_SPINE: "/images/presets/ekonomi-back.svg",
      INSIDE_PAGES: "/images/presets/ekonomi-inside.svg",
    },
  });

  const isBookCategory = formData.category === "BUKU_TEKS" || formData.category === "MODUL_DIKTAT";

  useEffect(() => {
    fetchCampuses();
  }, []);

  const fetchCampuses = async () => {
    try {
      const res = await fetch("/api/campuses");
      const data = await res.json();
      if (res.ok && data.campuses) {
        setCampuses(data.campuses);
        if (data.campuses.length > 0) {
          const defaultCampus = data.campuses[0];
          setFormData((prev) => ({
            ...prev,
            campusId: defaultCampus.id,
            codPointId: defaultCampus.codPoints[0]?.id || "",
          }));
        }
      }
    } catch {
      console.error("Failed to fetch campuses");
    }
  };

  const selectedCampus = campuses.find((c) => c.id === formData.campusId);

  const handleCampusChange = (campusId: string) => {
    const c = campuses.find((item) => item.id === campusId);
    setFormData((prev) => ({
      ...prev,
      campusId,
      codPointId: c?.codPoints[0]?.id || "",
    }));
  };

  const handleCategoryChange = (newCategory: string) => {
    const isNewBook = newCategory === "BUKU_TEKS" || newCategory === "MODUL_DIKTAT";
    setFormData((prev) => ({
      ...prev,
      category: newCategory,
      images: {
        FRONT: isNewBook ? "/images/presets/ekonomi-front.svg" : "/images/presets/kalkulator-front.svg",
        BACK_SPINE: isNewBook ? "/images/presets/ekonomi-back.svg" : "/images/presets/kalkulator-back.svg",
        INSIDE_PAGES: isNewBook ? "/images/presets/ekonomi-inside.svg" : "/images/presets/kalkulator-inside.svg",
      },
    }));
  };

  const handleQrisUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("File QRIS harus berupa gambar (PNG, JPG, WEBP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 450;
        const MAX_HEIGHT = 450;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        setFormData((prev) => ({ ...prev, qrisImage: dataUrl }));
        setErrorMsg(null);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      let finalCourseCode = formData.courseCode.trim();
      let finalCourseName = formData.courseName.trim();

      if (!isBookCategory) {
        if (!finalCourseCode) finalCourseCode = "UMUM";
        if (!finalCourseName) finalCourseName = "Perlengkapan Kuliah Umum";
      }

      const payload = {
        ...formData,
        courseCode: finalCourseCode,
        courseName: finalCourseName,
        semester: Number(formData.semester),
        originalPrice: Number(formData.originalPrice),
        price: Number(formData.price),
        qrisImage: formData.qrisImage || null,
        images: [
          { url: formData.images.FRONT, angle: "FRONT", sortOrder: 1 },
          { url: formData.images.BACK_SPINE, angle: "BACK_SPINE", sortOrder: 2 },
          { url: formData.images.INSIDE_PAGES, angle: "INSIDE_PAGES", sortOrder: 3 },
        ],
      };

      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.message || "Gagal membuat listing");
        return;
      }

      router.push(`/listings/${data.listing.id}`);
      router.refresh();
    } catch {
      setErrorMsg("Terjadi kesalahan server saat menyimpan listing.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-sm">
      <div className="border-b border-stone-100 pb-6 mb-6">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          Pasang Preloved Barang Kuliah
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-stone-900">
          Formulir Listing Preloved Mahasiswa
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-1">
          Unggah foto langsung dari perangkatmu dan isi informasi akademik atau perlengkapan kuliah.
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="space-y-4">
          <h3 className="text-sm font-extrabold text-stone-900 uppercase tracking-wider">
            1. Informasi Akademik & Judul Barang
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Kode Mata Kuliah (Kode MK) {isBookCategory ? "*" : ""}
              </label>
              <input
                type="text"
                required={isBookCategory}
                placeholder={isBookCategory ? "misal: EKO101, IF2120" : "misal: UMUM atau kosongkan"}
                value={formData.courseCode}
                onChange={(e) => setFormData({ ...formData, courseCode: e.target.value.toUpperCase() })}
                className="w-full px-3.5 py-2.5 bg-stone-50 focus:bg-white text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none uppercase font-mono font-bold"
              />
              <span className="text-[11px] text-stone-400 mt-1 block">
                {isBookCategory
                  ? "Digunakan mahasiswa untuk pencarian cepat."
                  : "Opsional — kosongkan jika untuk umum"}
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Nama Mata Kuliah {isBookCategory ? "*" : ""}
              </label>
              <input
                type="text"
                required={isBookCategory}
                placeholder={isBookCategory ? "misal: Pengantar Ilmu Ekonomi Mikro" : "misal: Perlengkapan Kuliah Umum"}
                value={formData.courseName}
                onChange={(e) => setFormData({ ...formData, courseName: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-stone-50 focus:bg-white text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none"
              />
              {!isBookCategory && (
                <span className="text-[11px] text-stone-400 mt-1 block">Opsional — kosongkan jika untuk umum</span>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Judul Listing Barang / Buku Preloved *
            </label>
            <input
              type="text"
              required
              placeholder="misal: Kalkulator Ilmiah Casio fx-991EX Mulus & Berfungsi Normal"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-stone-50 focus:bg-white text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Kategori Barang *
              </label>
              <select
                value={formData.category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full px-3 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Semester Kuliah *
              </label>
              <select
                value={formData.semester}
                onChange={(e) => setFormData({ ...formData, semester: Number(e.target.value) })}
                className="w-full px-3 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                  <option key={sem} value={sem}>
                    Semester {sem}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                {isBookCategory ? "Pengarang / Penerbit" : "Merek / Tipe Barang (Opsional)"}
              </label>
              <input
                type="text"
                placeholder={isBookCategory ? "misal: Erlangga / N. Gregory Mankiw" : "misal: Casio fx-991EX / Jas Lab OneMed"}
                value={formData.authorOrPublisher}
                onChange={(e) => setFormData({ ...formData, authorOrPublisher: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-6 border-t border-stone-100">
          <h3 className="text-sm font-extrabold text-stone-900 uppercase tracking-wider">
            2. Kondisi Fisik & Harga Perbandingan
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Kondisi Fisik Barang *
              </label>
              <select
                value={formData.condition}
                onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                className="w-full px-3 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none"
              >
                {CONDITIONS.map((cond) => (
                  <option key={cond.value} value={cond.value}>
                    {cond.label} - {cond.description}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Catatan Kondisi (Opsional)
              </label>
              <input
                type="text"
                placeholder="misal: Ada sedikit coretan pensil di halaman 20 / Berfungsi normal"
                value={formData.conditionNote}
                onChange={(e) => setFormData({ ...formData, conditionNote: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Harga Jual Preloved (Rp) *
              </label>
              <input
                type="number"
                required
                min="1000"
                placeholder="misal: 45000"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none font-bold text-emerald-700"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Harga Barang Baru / Estimasi (Rp) *
              </label>
              <input
                type="number"
                required
                min="1000"
                placeholder="misal: 150000"
                value={formData.originalPrice}
                onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-6 border-t border-stone-100">
          <h3 className="text-sm font-extrabold text-stone-900 uppercase tracking-wider">
            3. Metode Pembayaran QRIS Penjual (Opsional)
          </h3>
          <p className="text-xs text-stone-500">
            Unggah QRIS pribadimu (GoPay, BCA, OVO, Dana, dll) agar pembeli dapat membayar non-tunai saat COD. Jika dikosongkan, pembeli hanya bisa membayar Tunai.
          </p>

          <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 flex flex-col sm:flex-row items-center gap-6">
            {formData.qrisImage ? (
              <div className="relative w-32 h-32 rounded-xl bg-white border border-stone-300 overflow-hidden shrink-0 shadow-xs">
                <img src={formData.qrisImage} alt="QRIS Preview" className="w-full h-full object-contain p-1" />
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, qrisImage: "" })}
                  className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-lg shadow hover:bg-red-700"
                  title="Hapus QRIS"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="w-32 h-32 rounded-xl bg-stone-100 border border-dashed border-stone-300 flex flex-col items-center justify-center text-stone-400 shrink-0">
                <QrCode className="w-8 h-8 mb-1" />
                <span className="text-[10px] font-bold">Belum Ada QRIS</span>
              </div>
            )}

            <div className="flex-1 space-y-2 w-full">
              <label className="block text-xs font-bold text-stone-700">
                Pilih File Gambar QRIS (*.png, *.jpg, *.webp)
              </label>
              <div className="flex items-center gap-2">
                <label className="cursor-pointer px-4 py-2.5 bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 rounded-xl font-bold text-xs shadow-xs transition-all flex items-center gap-2">
                  <Upload className="w-4 h-4 text-emerald-600" />
                  <span>Unggah & Kompres QRIS</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleQrisUpload}
                    className="hidden"
                  />
                </label>
                {formData.qrisImage && (
                  <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                    ✓ QRIS Siap Digunakan
                  </span>
                )}
              </div>
              <p className="text-[11px] text-stone-400">
                Otomatis dikompres ke ukuran optimal di bawah ~60 KB.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-6 border-t border-stone-100">
          <h3 className="text-sm font-extrabold text-stone-900 uppercase tracking-wider">
            4. Lokasi Kampus & Titik COD Aman
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Kampus Asal *
              </label>
              <select
                value={formData.campusId}
                onChange={(e) => handleCampusChange(e.target.value)}
                className="w-full px-3 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none"
              >
                {campuses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.shortName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Titik COD Kampus Terdekat *
              </label>
              <select
                value={formData.codPointId}
                onChange={(e) => setFormData({ ...formData, codPointId: e.target.value })}
                className="w-full px-3 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-300 focus:border-emerald-500 outline-none"
              >
                {selectedCampus?.codPoints.map((point) => (
                  <option key={point.id} value={point.id}>
                    {point.name} {point.area ? `(${point.area})` : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 font-bold text-amber-900 text-sm">
                <Sparkles className="w-4 h-4 text-amber-600 fill-amber-400" />
                Highlight Listing (Tampil di Urutan Teratas)
              </div>
              <p className="text-xs text-amber-800">
                Produkmu akan diberi lencana emas dan diprioritaskan pada pencarian.
              </p>
            </div>
            <input
              type="checkbox"
              checked={formData.isHighlighted}
              onChange={(e) => setFormData({ ...formData, isHighlighted: e.target.checked })}
              className="w-5 h-5 accent-amber-600 rounded cursor-pointer"
            />
          </div>
        </div>

        <div className="space-y-4 pt-6 border-t border-stone-100">
          <h3 className="text-sm font-extrabold text-stone-900 uppercase tracking-wider">
            5. Tiga (3) Sudut Foto Wajib Kondisi Fisik
          </h3>
          <p className="text-xs text-stone-500">
            {isBookCategory
              ? "BukuLoop mewajibkan 3 foto agar pembeli dapat melihat sampul depan, punggung/belakang, dan halaman dalam."
              : "Unggah 3 sudut foto kondisi fisik barang agar pembeli semakin yakin."}
          </p>

          <ImageUploadPreset
            category={formData.category}
            images={formData.images}
            onChange={(images) => setFormData({ ...formData, images })}
          />
        </div>

        <div className="pt-6 border-t border-stone-100 flex items-center justify-end gap-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-5 py-2.5 text-sm font-semibold text-stone-600 hover:text-stone-900"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition-all disabled:opacity-50"
          >
            {loading ? "Menerbitkan..." : "Terbitkan Listing Sekarang 🚀"}
          </button>
        </div>
      </form>
    </div>
  );
}
