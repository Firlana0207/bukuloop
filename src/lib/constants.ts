export const PLATFORM_FEE_IDR = 3000;

export const CATEGORIES = [
  { value: "BUKU_TEKS", label: "Buku Teks" },
  { value: "MODUL_DIKTAT", label: "Modul / Diktat" },
  { value: "ALAT_PRAKTIKUM", label: "Alat Praktikum" },
  { value: "ELEKTRONIK_KULIAH", label: "Elektronik Kuliah" },
] as const;

export const CONDITIONS = [
  {
    value: "SEPERTI_BARU",
    label: "Seperti Baru",
    description: "Mulus, tanpa coretan, lipatan, atau noda sama sekali.",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    value: "MULUS_MINIM_CORETAN",
    label: "Mulus - Minim Coretan",
    description: "Ada stabilo atau catatan pensil rapi pada <20% halaman.",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200",
  },
  {
    value: "LAYAK_PAKAI",
    label: "Layak Pakai",
    description: "Ada coretan atau lipatan wajar, semua halaman lengkap & terbaca.",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
] as const;

export const IMAGE_ANGLES = [
  {
    angle: "FRONT",
    title: "Sampul Depan",
    hint: "Pastikan judul, edisi, dan sudut sampul depan terlihat jelas.",
    sortOrder: 1,
  },
  {
    angle: "BACK_SPINE",
    title: "Tampak Belakang / Punggung",
    hint: "Tunjukkan kondisi jilidan punggung dan cover belakang.",
    sortOrder: 2,
  },
  {
    angle: "INSIDE_PAGES",
    title: "Kondisi Halaman Dalam",
    hint: "Foto bagian dalam untuk memperlihatkan stabilo/catatan secara jujur.",
    sortOrder: 3,
  },
] as const;

export const PRESET_IMAGE_SETS = [
  {
    slug: "ekonomi",
    label: "Preset Buku Ekonomi / Manajemen",
    front: "/images/presets/ekonomi-front.svg",
    back: "/images/presets/ekonomi-back.svg",
    inside: "/images/presets/ekonomi-inside.svg",
  },
  {
    slug: "informatika",
    label: "Preset Buku Informatika / Teknik",
    front: "/images/presets/informatika-front.svg",
    back: "/images/presets/informatika-back.svg",
    inside: "/images/presets/informatika-inside.svg",
  },
  {
    slug: "akuntansi",
    label: "Preset Buku Akuntansi",
    front: "/images/presets/akuntansi-front.svg",
    back: "/images/presets/akuntansi-back.svg",
    inside: "/images/presets/akuntansi-inside.svg",
  },
  {
    slug: "kalkulus",
    label: "Preset Diktat / Modul Kuliah",
    front: "/images/presets/kalkulus-front.svg",
    back: "/images/presets/kalkulus-back.svg",
    inside: "/images/presets/kalkulus-inside.svg",
  },
  {
    slug: "jaslab",
    label: "Preset Jas Lab & Alat Praktikum",
    front: "/images/presets/jaslab-front.svg",
    back: "/images/presets/jaslab-back.svg",
    inside: "/images/presets/jaslab-inside.svg",
  },
  {
    slug: "kalkulator",
    label: "Preset Kalkulator Ilmiah / Elektronik",
    front: "/images/presets/kalkulator-front.svg",
    back: "/images/presets/kalkulator-back.svg",
    inside: "/images/presets/kalkulator-inside.svg",
  },
] as const;

export const TRANSACTION_STATUS_META: Record<
  string,
  { label: string; badgeClass: string; description: string }
> = {
  PENDING_CONFIRMATION: {
    label: "Menunggu Konfirmasi",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    description: "Menunggu penjual menyetujui titik dan jadwal temu COD.",
  },
  SCHEDULED: {
    label: "Jadwal COD Disepakati",
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
    description: "Penjual menyetujui jadwal. Silakan bertemu di Titik COD Kampus.",
  },
  COMPLETED: {
    label: "COD Selesai",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    description: "Barang telah diserahkan dan dikonfirmasi oleh pembeli.",
  },
  CANCELLED: {
    label: "Dibatalkan",
    badgeClass: "bg-stone-100 text-stone-600 border-stone-200",
    description: "Permintaan COD dibatalkan. Barang kembali tersedia di katalog.",
  },
};

export function getCategoryLabel(category: string): string {
  return CATEGORIES.find((c) => c.value === category)?.label ?? category;
}

export function getConditionMeta(condition: string) {
  return (
    CONDITIONS.find((c) => c.value === condition) ?? {
      value: condition,
      label: condition,
      description: "",
      badgeClass: "bg-stone-100 text-stone-700 border-stone-200",
    }
  );
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calcSavingsPercent(price: number, originalPrice: number): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}
