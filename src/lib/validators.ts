import { z } from "zod";
import { isValidIndonesianAcademicEmail } from "@/lib/auth";

export const registerSchema = z.object({
  name: z.string().trim().min(3, "Nama lengkap minimal 3 karakter").max(80),
  email: z
    .string()
    .trim()
    .email("Format email tidak valid")
    .refine(
      (val) => isValidIndonesianAcademicEmail(val),
      "Gunakan email kampus Indonesia berakhiran .ac.id (contoh: nama@students.undip.ac.id)"
    ),
  password: z
    .string()
    .min(6, "Password minimal 6 karakter")
    .max(72, "Password maksimal 72 karakter"),
  faculty: z.string().trim().min(2, "Fakultas wajib diisi").max(100),
  major: z.string().trim().min(2, "Program studi wajib diisi").max(100),
  semester: z.coerce.number().int().min(1).max(14),
  whatsapp: z.string().trim().min(8, "Nomor HP wajib diisi (minimal 8 digit)").max(20, "Nomor HP maksimal 20 digit"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const createListingSchema = z
  .object({
    title: z.string().trim().min(5, "Judul barang minimal 5 karakter").max(140),
    description: z
      .string()
      .trim()
      .min(5, "Deskripsi kondisi barang minimal 5 karakter")
      .max(1500)
      .optional()
      .or(z.literal(""))
      .transform((val) => val || "Barang preloved berkualitas mahasiswa kampus."),
    category: z.enum([
      "BUKU_TEKS",
      "MODUL_DIKTAT",
      "ALAT_PRAKTIKUM",
      "ELEKTRONIK_KULIAH",
      "TEXTBOOK",
      "ELECTRONICS",
      "LAB_GEAR",
    ]),
    courseCode: z
      .string()
      .trim()
      .min(3, "Kode MK minimal 3 karakter (misal: EKO101)")
      .max(20)
      .transform((v) => v.toUpperCase().replace(/\s+/g, "")),
    courseName: z
      .string()
      .trim()
      .min(3, "Nama mata kuliah minimal 3 karakter")
      .max(120),
    faculty: z.string().trim().min(2, "Fakultas wajib diisi").max(100).optional().or(z.literal("")),
    semester: z.coerce.number().int().min(1).max(8),
    condition: z.enum([
      "SEPERTI_BARU",
      "MULUS_MINIM_CORETAN",
      "LAYAK_PAKAI",
      "LIKE_NEW",
      "GOOD",
      "FAIR",
    ]),
    price: z.coerce.number().int().min(5000, "Harga jual minimal Rp5.000").max(20000000),
    originalPrice: z.coerce
      .number()
      .int()
      .min(5000, "Estimasi harga baru minimal Rp5.000")
      .max(50000000),
    campusId: z.string().min(1, "Pilih kampus"),
    codPointId: z.string().min(1, "Pilih titik COD kampus"),
    isHighlighted: z.boolean().optional().default(false),
    qrisImage: z.string().optional().nullable().or(z.literal("")),
    images: z.union([
      z.object({
        FRONT: z.string().min(1, "Foto sampul depan wajib diunggah"),
        BACK_SPINE: z.string().min(1, "Foto tampak belakang/punggung wajib diunggah"),
        INSIDE_PAGES: z.string().min(1, "Foto kondisi halaman dalam wajib diunggah"),
      }),
      z.array(
        z.object({
          angle: z.string(),
          url: z.string(),
          sortOrder: z.number().optional(),
        })
      ).min(1, "Minimal 1 foto wajib diunggah"),
    ]),
  })
  .refine((data) => data.originalPrice >= data.price, {
    message: "Harga baru pembanding harus lebih besar atau sama dengan harga jual bekas",
    path: ["originalPrice"],
  });

export const createTransactionSchema = z.object({
  listingId: z.string().min(1, "Listing wajib dipilih"),
  codPointId: z.string().min(1, "Titik COD wajib dipilih"),
  scheduledAt: z.string().min(1, "Jadwal temu COD wajib diisi"),
  paymentMethod: z.enum(["CASH", "QRIS"]).optional().default("CASH"),
  meetingNotes: z.string().trim().max(300).optional().or(z.literal("")),
});

export const updateTransactionSchema = z.object({
  action: z.enum(["ACCEPT", "REJECT", "COMPLETE", "CANCEL", "MARK_PAID"]),
  cancelReason: z.string().trim().max(250).optional().or(z.literal("")),
});

export const createWishlistSchema = z.object({
  title: z.string().trim().min(5, "Judul kebutuhan minimal 5 karakter").max(140),
  courseCode: z
    .string()
    .trim()
    .min(3, "Kode MK wajib diisi")
    .max(20)
    .transform((v) => v.toUpperCase().replace(/\s+/g, "")),
  courseName: z.string().trim().min(3, "Nama mata kuliah wajib diisi").max(120),
  semester: z.coerce.number().int().min(1).max(8),
  maxBudget: z.coerce.number().int().min(5000, "Budget minimal Rp5.000").max(20000000),
  campusId: z.string().min(1, "Kampus wajib dipilih"),
  preferredCodArea: z.string().trim().min(3, "Area COD wajib diisi").max(120),
  notes: z.string().trim().max(400).optional().or(z.literal("")),
});

export const createWishlistOfferSchema = z.object({
  listingId: z.string().min(1, "Pilih listing barang milikmu"),
  offeredPrice: z.coerce.number().int().min(5000, "Harga penawaran minimal Rp5.000").max(20000000),
  message: z.string().trim().min(5, "Tulis pesan singkat untuk pembeli").max(400),
});

export const promoBannerSchema = z.object({
  partnerName: z.string().trim().min(3).max(100),
  title: z.string().trim().min(5).max(140),
  subtitle: z.string().trim().min(5).max(240),
  badgeText: z.string().trim().min(2).max(50),
  promoCode: z.string().trim().min(2).max(30),
  ctaLabel: z.string().trim().min(2).max(40),
  targetUrl: z.string().trim().min(1).max(200),
  isActive: z.boolean().optional().default(true),
});
