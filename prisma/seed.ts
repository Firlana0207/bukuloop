import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding BukuLoop database...");

  // Clear existing data in dependency order
  await prisma.wishlistOffer.deleteMany();
  await prisma.wishlistRequest.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.listingImage.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.promoBanner.deleteMany();
  await prisma.codPoint.deleteMany();
  await prisma.user.deleteMany();
  await prisma.campus.deleteMany();

  // 1. Campuses
  const undip = await prisma.campus.create({
    data: {
      name: "Universitas Diponegoro",
      shortName: "UNDIP",
      emailDomain: "undip.ac.id",
      city: "Semarang",
    },
  });

  const ui = await prisma.campus.create({
    data: {
      name: "Universitas Indonesia",
      shortName: "UI",
      emailDomain: "ui.ac.id",
      city: "Depok",
    },
  });

  const itb = await prisma.campus.create({
    data: {
      name: "Institut Teknologi Bandung",
      shortName: "ITB",
      emailDomain: "itb.ac.id",
      city: "Bandung",
    },
  });

  const ub = await prisma.campus.create({
    data: {
      name: "Universitas Brawijaya",
      shortName: "UB",
      emailDomain: "ub.ac.id",
      city: "Malang",
    },
  });

  const ugm = await prisma.campus.create({
    data: {
      name: "Universitas Gadjah Mada",
      shortName: "UGM",
      emailDomain: "ugm.ac.id",
      city: "Yogyakarta",
    },
  });

  // 2. COD Points (8 realistic campus points)
  const codUndipPerpus = await prisma.codPoint.create({
    data: {
      name: "Perpustakaan Pusat UNDIP",
      area: "Lobi Utama & Gazebo Depan, Tembalang",
      openHours: "08.00 - 17.30 WIB",
      notes: "Area ramai mahasiswa dengan CCTV pos satpam utama.",
      campusId: undip.id,
    },
  });

  const codUndipFeb = await prisma.codPoint.create({
    data: {
      name: "Student Center & Gazebo FEB UNDIP",
      area: "Selasar Gedung Dekanat FEB Tembalang",
      openHours: "08.30 - 16.30 WIB",
      notes: "Cocok untuk transaksi antar jam kuliah gedung A-C.",
      campusId: undip.id,
    },
  });

  const codUiPerpus = await prisma.codPoint.create({
    data: {
      name: "Perpustakaan Pusat UI (Crystal of Knowledge)",
      area: "Teras Kopi & Lobby Utama",
      openHours: "08.00 - 19.00 WIB",
      notes: "Dekat halte Bikun Perpustakaan Pusat.",
      campusId: ui.id,
    },
  });

  const codUiFeb = await prisma.codPoint.create({
    data: {
      name: "Kantin Dallas & Selasar FEB UI",
      area: "Meja Tengah Kantin Dallas",
      openHours: "08.00 - 16.30 WIB",
      notes: "Titik temu favorit mahasiswa rumpun sosial humaniora.",
      campusId: ui.id,
    },
  });

  const codItbCc = await prisma.codPoint.create({
    data: {
      name: "Campus Center Timur ITB",
      area: "Selasar Timur Depan Gazebo",
      openHours: "08.00 - 18.00 WIB",
      notes: "Akses mudah dari gerbang Ganesha maupun jurusan.",
      campusId: itb.id,
    },
  });

  const codItbPerpus = await prisma.codPoint.create({
    data: {
      name: "Perpustakaan Pusat ITB",
      area: "Lobi Lantai 1 Area Locker",
      openHours: "08.30 - 17.00 WIB",
      notes: "Aman, tenang, dan dekat petugas keamanan gedung.",
      campusId: itb.id,
    },
  });

  const codUbGazebo = await prisma.codPoint.create({
    data: {
      name: "Gazebo Raden Wijaya & Perpus UB",
      area: "Lapangan Gazebo Depan Perpustakaan UB",
      openHours: "08.00 - 17.00 WIB",
      notes: "Titik kumpul sentral di area Veteran Malang.",
      campusId: ub.id,
    },
  });

  await prisma.codPoint.create({
    data: {
      name: "Perpustakaan Pusat UGM",
      area: "Selasar Sayap Selatan (Bulaksumur)",
      openHours: "08.00 - 18.00 WIB",
      notes: "Area terang dan terbuka dekat parkir terpadu.",
      campusId: ugm.id,
    },
  });

  // 3. Users (Explicitly verified demo accounts + campus peers)
  const demoPasswordHash = await bcrypt.hash("DemoLoop2026!", 10);

  const nadiaBuyer = await prisma.user.create({
    data: {
      name: "Nadia Putri",
      email: "nadia.putri@students.undip.ac.id",
      passwordHash: demoPasswordHash,
      faculty: "Fakultas Ekonomika dan Bisnis",
      major: "Akuntansi",
      semester: 3,
      whatsapp: "081234567801",
      isVerified: true,
      demoRole: "BUYER",
      campusId: undip.id,
    },
  });

  const bagasSeller = await prisma.user.create({
    data: {
      name: "Bagas Pratama",
      email: "bagas.pratama@students.undip.ac.id",
      passwordHash: demoPasswordHash,
      faculty: "Fakultas Sains dan Matematika",
      major: "Informatika",
      semester: 6,
      whatsapp: "081234567802",
      isVerified: true,
      demoRole: "SELLER",
      campusId: undip.id,
    },
  });

  const rakaUi = await prisma.user.create({
    data: {
      name: "Raka Mahendra",
      email: "raka.mahendra@ui.ac.id",
      passwordHash: demoPasswordHash,
      faculty: "Fakultas Ekonomi dan Bisnis",
      major: "Ilmu Ekonomi",
      semester: 5,
      whatsapp: "081234567803",
      isVerified: true,
      campusId: ui.id,
    },
  });

  const citraItb = await prisma.user.create({
    data: {
      name: "Citra Lestari",
      email: "citra.lestari@itb.ac.id",
      passwordHash: demoPasswordHash,
      faculty: "STEI (Teknik Elektro & Informatika)",
      major: "Teknik Informatika",
      semester: 4,
      whatsapp: "081234567804",
      isVerified: true,
      campusId: itb.id,
    },
  });

  const dimasUb = await prisma.user.create({
    data: {
      name: "Dimas Wijaya",
      email: "dimas.wijaya@student.ub.ac.id",
      passwordHash: demoPasswordHash,
      faculty: "Fakultas MIPA",
      major: "Kimia",
      semester: 4,
      whatsapp: "081234567805",
      isVerified: true,
      campusId: ub.id,
    },
  });

  // 4. Listings (13 listings with 3 standardized images each)
  const listingSeeds = [
    {
      title: "Pengantar Ekonomi Mikro — N. Gregory Mankiw (Edisi Terbaru)",
      description:
        "Buku teks wajib semester awal FEB. Kondisi masih sangat mulus, hanya stabilo rapi di Bab 2 & 4 (<15% halaman). Lengkap tidak ada halaman robek.",
      category: "BUKU_TEKS",
      courseCode: "EKO101",
      courseName: "Pengantar Ekonomi Mikro",
      faculty: "Fakultas Ekonomika dan Bisnis",
      semester: 1,
      condition: "MULUS_MINIM_CORETAN",
      price: 75000,
      originalPrice: 210000,
      isHighlighted: true,
      status: "AVAILABLE",
      sellerId: bagasSeller.id,
      campusId: undip.id,
      codPointId: codUndipFeb.id,
      presetSlug: "ekonomi",
    },
    {
      title: "Algoritma & Struktur Data + Matematika Diskrit (Rinaldi Munir)",
      description:
        "Dipakai 1 semester di STEI/Informatika. Halaman bersih tanpa coretan spidol, sampul sudah dilapisi plastik bening agar awet.",
      category: "BUKU_TEKS",
      courseCode: "IF2120",
      courseName: "Matematika Diskrit & Struktur Data",
      faculty: "STEI (Teknik Elektro & Informatika)",
      semester: 3,
      condition: "SEPERTI_BARU",
      price: 65000,
      originalPrice: 185000,
      isHighlighted: true,
      status: "AVAILABLE",
      sellerId: citraItb.id,
      campusId: itb.id,
      codPointId: codItbCc.id,
      presetSlug: "informatika",
    },
    {
      title: "Pengantar Akuntansi 1 — Weygandt, Kimmel & Kieso (IFRS)",
      description:
        "Buku pegangan utama AKT101. Ada catatan pensil tipis pada latihan jurnal penyesuaian yang mudah dihapus, jilidan punggung sangat kokoh.",
      category: "BUKU_TEKS",
      courseCode: "AKT101",
      courseName: "Pengantar Akuntansi I",
      faculty: "Fakultas Ekonomi dan Bisnis",
      semester: 1,
      condition: "MULUS_MINIM_CORETAN",
      price: 85000,
      originalPrice: 265000,
      isHighlighted: true,
      status: "AVAILABLE",
      sellerId: rakaUi.id,
      campusId: ui.id,
      codPointId: codUiFeb.id,
      presetSlug: "akuntansi",
    },
    {
      title: "Diktat Kalkulus Dasar I & Kumpulan Pembahasan Soal UTS/UAS",
      description:
        "Diktat jilid spiral rapi berisi rangkuman limit, turunan, integral, serta paket soal tahun lalu beserta pembahasannya.",
      category: "MODUL_DIKTAT",
      courseCode: "MAT101",
      courseName: "Kalkulus Dasar I",
      faculty: "Fakultas Sains dan Matematika",
      semester: 1,
      condition: "MULUS_MINIM_CORETAN",
      price: 28000,
      originalPrice: 75000,
      isHighlighted: false,
      status: "RESERVED",
      sellerId: bagasSeller.id,
      campusId: undip.id,
      codPointId: codUndipPerpus.id,
      presetSlug: "kalkulus",
    },
    {
      title: "Jas Lab Lengan Panjang Katun Drill (Ukuran M) + Kacamata Safety",
      description:
        "Sudah dicuci bersih dan disetrika rapi. Bebas noda reagen kimia, kancing lengkap semua, termasuk kacamata pelindung praktikum.",
      category: "ALAT_PRAKTIKUM",
      courseCode: "KIM102",
      courseName: "Praktikum Kimia Dasar",
      faculty: "Fakultas MIPA",
      semester: 2,
      condition: "SEPERTI_BARU",
      price: 55000,
      originalPrice: 145000,
      isHighlighted: false,
      status: "AVAILABLE",
      sellerId: dimasUb.id,
      campusId: ub.id,
      codPointId: codUbGazebo.id,
      presetSlug: "jaslab",
    },
    {
      title: "Kalkulator Ilmiah Casio fx-991EX ClassWiz Original (552 Fungsi)",
      description:
        "Normal 100%, layar LCD tajam, tombol empuk, cocok untuk Statistika, Ekonomi, dan Teknik. Lengkap dengan tutup geser pelindung.",
      category: "ELEKTRONIK_KULIAH",
      courseCode: "STA201",
      courseName: "Statistika Terapan",
      faculty: "Fakultas Sains dan Matematika",
      semester: 3,
      condition: "SEPERTI_BARU",
      price: 195000,
      originalPrice: 440000,
      isHighlighted: false,
      status: "AVAILABLE",
      sellerId: bagasSeller.id,
      campusId: undip.id,
      codPointId: codUndipPerpus.id,
      presetSlug: "kalkulator",
    },
    {
      title: "Manajemen Pemasaran — Philip Kotler & Kevin Keller (Edisi 15)",
      description:
        "Buku wajib jurusan Manajemen & Bisnis. Terdapat beberapa catatan stabilo di bab segmentasi pasar, seluruh halaman utuh.",
      category: "BUKU_TEKS",
      courseCode: "MAN204",
      courseName: "Manajemen Pemasaran",
      faculty: "Fakultas Ekonomika dan Bisnis",
      semester: 4,
      condition: "MULUS_MINIM_CORETAN",
      price: 95000,
      originalPrice: 290000,
      isHighlighted: false,
      status: "AVAILABLE",
      sellerId: bagasSeller.id,
      campusId: undip.id,
      codPointId: codUndipFeb.id,
      presetSlug: "ekonomi",
    },
    {
      title: "Modul Praktikum Biologi Sel & Molekuler + Atlas Preparat",
      description:
        "Layak pakai banget untuk praktikum biologi semester 2. Ada beberapa catatan lab di bagian belakang, semua tabel dan gambar jelas.",
      category: "MODUL_DIKTAT",
      courseCode: "BIO102",
      courseName: "Biologi Sel dan Molekuler",
      faculty: "Fakultas MIPA",
      semester: 2,
      condition: "LAYAK_PAKAI",
      price: 35000,
      originalPrice: 95000,
      isHighlighted: false,
      status: "AVAILABLE",
      sellerId: dimasUb.id,
      campusId: ub.id,
      codPointId: codUbGazebo.id,
      presetSlug: "jaslab",
    },
    {
      title: "Strategi Algoritma & Pemrograman Kompetitif (C++ / Python)",
      description:
        "Sangat membantu untuk tugas besar IF2211 (Greedy, DP, Backtracking, Graph). Tanpa coretan sama sekali.",
      category: "BUKU_TEKS",
      courseCode: "IF2211",
      courseName: "Strategi Algoritma",
      faculty: "STEI (Teknik Elektro & Informatika)",
      semester: 4,
      condition: "SEPERTI_BARU",
      price: 60000,
      originalPrice: 175000,
      isHighlighted: false,
      status: "AVAILABLE",
      sellerId: citraItb.id,
      campusId: itb.id,
      codPointId: codItbPerpus.id,
      presetSlug: "informatika",
    },
    {
      title: "Statistika Ekonomi & Bisnis — Lind, Marchal & Wathen",
      description:
        "Lengkap dengan tabel distribusi Z, t, Chi-Square di halaman lampiran. Kondisi layak pakai, tepi cover sedikit menekuk wajar.",
      category: "BUKU_TEKS",
      courseCode: "EKO202",
      courseName: "Statistika Ekonomi",
      faculty: "Fakultas Ekonomi dan Bisnis",
      semester: 3,
      condition: "LAYAK_PAKAI",
      price: 80000,
      originalPrice: 245000,
      isHighlighted: false,
      status: "AVAILABLE",
      sellerId: rakaUi.id,
      campusId: ui.id,
      codPointId: codUiPerpus.id,
      presetSlug: "ekonomi",
    },
    {
      title: "Diktat Fisika Dasar I + Modul Laporan Praktikum Mekanika",
      description:
        "Diktat resmi laboratorium fisika dasar + contoh grafik pengolahan data praktikum. Rapi dan terbaca jelas.",
      category: "MODUL_DIKTAT",
      courseCode: "FIS101",
      courseName: "Fisika Dasar I",
      faculty: "Fakultas Sains dan Matematika",
      semester: 1,
      condition: "MULUS_MINIM_CORETAN",
      price: 32000,
      originalPrice: 85000,
      isHighlighted: false,
      status: "AVAILABLE",
      sellerId: bagasSeller.id,
      campusId: undip.id,
      codPointId: codUndipPerpus.id,
      presetSlug: "kalkulus",
    },
    {
      title: "Akuntansi Biaya (Cost Accounting) — Horngren, Datar, Rajan",
      description:
        "Edisi lengkap untuk semester 4–5 Akuntansi. Coretan pensil minim pada bab Activity-Based Costing.",
      category: "BUKU_TEKS",
      courseCode: "AKT203",
      courseName: "Akuntansi Biaya",
      faculty: "Fakultas Ekonomi dan Bisnis",
      semester: 5,
      condition: "MULUS_MINIM_CORETAN",
      price: 78000,
      originalPrice: 230000,
      isHighlighted: false,
      status: "AVAILABLE",
      sellerId: rakaUi.id,
      campusId: ui.id,
      codPointId: codUiFeb.id,
      presetSlug: "akuntansi",
    },
    {
      title: "Modul Praktikum Statistika & Olah Data SPSS Mahasiswa",
      description:
        "Modul praktikum olah data regresi dan uji asumsi klasik. Sudah terjual melalui COD Kampus UNDIP.",
      category: "MODUL_DIKTAT",
      courseCode: "EKO102",
      courseName: "Praktikum Statistika Bisnis",
      faculty: "Fakultas Ekonomika dan Bisnis",
      semester: 2,
      condition: "SEPERTI_BARU",
      price: 40000,
      originalPrice: 120000,
      isHighlighted: false,
      status: "SOLD",
      sellerId: bagasSeller.id,
      campusId: undip.id,
      codPointId: codUndipFeb.id,
      presetSlug: "ekonomi",
    },
  ];

  const createdListings: Record<string, { id: string; price: number; originalPrice: number }> = {};

  for (const item of listingSeeds) {
    const { presetSlug, ...data } = item;
    const created = await prisma.listing.create({
      data: {
        ...data,
        images: {
          create: [
            {
              angle: "FRONT",
              url: `/images/presets/${presetSlug}-front.svg`,
              sortOrder: 1,
            },
            {
              angle: "BACK_SPINE",
              url: `/images/presets/${presetSlug}-back.svg`,
              sortOrder: 2,
            },
            {
              angle: "INSIDE_PAGES",
              url: `/images/presets/${presetSlug}-inside.svg`,
              sortOrder: 3,
            },
          ],
        },
      },
    });
    createdListings[item.courseCode] = {
      id: created.id,
      price: created.price,
      originalPrice: created.originalPrice,
    };
  }

  // 5. Transactions (3 transactions covering COMPLETED, SCHEDULED, PENDING_CONFIRMATION)
  const completedDate = new Date(Date.now() - 4 * 24 * 60 * 60 * 1000);
  const scheduledDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const pendingDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);

  await prisma.transaction.create({
    data: {
      listingId: createdListings["EKO102"].id,
      buyerId: nadiaBuyer.id,
      sellerId: bagasSeller.id,
      codPointId: codUndipFeb.id,
      scheduledAt: completedDate,
      meetingNotes: "Ketemu di Gazebo dekat kantin FEB jam istirahat siang.",
      itemPrice: createdListings["EKO102"].price,
      platformFee: 3000,
      totalAmount: createdListings["EKO102"].price + 3000,
      status: "COMPLETED",
      completedAt: completedDate,
    },
  });

  await prisma.transaction.create({
    data: {
      listingId: createdListings["MAT101"].id,
      buyerId: nadiaBuyer.id,
      sellerId: bagasSeller.id,
      codPointId: codUndipPerpus.id,
      scheduledAt: scheduledDate,
      meetingNotes: "Bertemu di depan meja informasi Lobi Perpustakaan Pusat UNDIP.",
      itemPrice: createdListings["MAT101"].price,
      platformFee: 3000,
      totalAmount: createdListings["MAT101"].price + 3000,
      status: "SCHEDULED",
    },
  });

  await prisma.transaction.create({
    data: {
      listingId: createdListings["STA201"].id,
      buyerId: dimasUb.id,
      sellerId: bagasSeller.id,
      codPointId: codUndipPerpus.id,
      scheduledAt: pendingDate,
      meetingNotes: "Titip lewat teman satu kos di Tembalang saat jam 14.00 WIB.",
      itemPrice: createdListings["STA201"].price,
      platformFee: 3000,
      totalAmount: createdListings["STA201"].price + 3000,
      status: "PENDING_CONFIRMATION",
    },
  });

  // 6. Wishlist Requests (5 realistic posts + 1 pre-linked offer)
  await prisma.wishlistRequest.create({
    data: {
      requesterId: nadiaBuyer.id,
      campusId: undip.id,
      title: "Dicari: Buku Pengantar Akuntansi Weygandt Kimmel Kieso",
      courseCode: "AKT101",
      courseName: "Pengantar Akuntansi I",
      semester: 1,
      maxBudget: 90000,
      preferredCodArea: "COD Gazebo / Kantin FEB UNDIP",
      notes: "Diutamakan kondisi mulus atau coretan pensil tipis, untuk adik tingkat.",
      status: "OPEN",
    },
  });

  await prisma.wishlistRequest.create({
    data: {
      requesterId: dimasUb.id,
      campusId: ub.id,
      title: "Dicari: Kalkulator Ilmiah Casio fx-991EX / fx-570EX",
      courseCode: "STA201",
      courseName: "Statistika Terapan",
      semester: 3,
      maxBudget: 210000,
      preferredCodArea: "COD Gazebo Raden Wijaya UB",
      notes: "Wajib layar jelas dan tombol normal semua untuk ujian minggu depan.",
      status: "OPEN",
    },
  });

  await prisma.wishlistRequest.create({
    data: {
      requesterId: citraItb.id,
      campusId: itb.id,
      title: "Dicari: Buku Algoritma & Struktur Data (Munir / CLRS)",
      courseCode: "IF2120",
      courseName: "Matematika Diskrit & Struktur Data",
      semester: 3,
      maxBudget: 75000,
      preferredCodArea: "COD Campus Center Timur ITB",
      notes: "Boleh edisi lama asalkan semua bab graph dan tree lengkap.",
      status: "OPEN",
    },
  });

  const wishlistEko = await prisma.wishlistRequest.create({
    data: {
      requesterId: rakaUi.id,
      campusId: ui.id,
      title: "Dicari: Pengantar Ekonomi Mikro N. Gregory Mankiw",
      courseCode: "EKO101",
      courseName: "Pengantar Ekonomi Mikro",
      semester: 1,
      maxBudget: 85000,
      preferredCodArea: "COD Kantin Dallas FEB UI / Perpus UI",
      notes: "Butuh cepat sebelum kuis minggu ke-3.",
      status: "OPEN",
    },
  });

  await prisma.wishlistRequest.create({
    data: {
      requesterId: nadiaBuyer.id,
      campusId: undip.id,
      title: "Dicari: Manajemen Pemasaran Kotler & Keller Edisi 15",
      courseCode: "MAN204",
      courseName: "Manajemen Pemasaran",
      semester: 4,
      maxBudget: 100000,
      preferredCodArea: "COD Perpustakaan Pusat UNDIP",
      notes: "Siap COD hari kerja jam 10.00 - 15.00 WIB.",
      status: "OPEN",
    },
  });

  await prisma.wishlistOffer.create({
    data: {
      wishlistRequestId: wishlistEko.id,
      listingId: createdListings["EKO101"].id,
      sellerId: bagasSeller.id,
      offeredPrice: 75000,
      message: "Halo! Saya punya Pengantar Ekonomi Mikro Mankiw EKO101 kondisi mulus stabilo rapi <15%, harga pas Rp75.000.",
      status: "PENDING",
    },
  });

  // 7. Promo Banners (Manageable demo bookstore & printing partners)
  await prisma.promoBanner.createMany({
    data: [
      {
        partnerName: "Tembalang Campus Press & Fotokopi",
        title: "Cetak Diktat & Jilid Spiral Mulai Rp12.000/Eksemplar",
        subtitle: "Khusus mahasiswa terverifikasi — tunjukkan profil BukuLoop di outlet dekat gerbang utama.",
        badgeText: "Mitra Percetakan Kampus",
        promoCode: "LOOPCETAK20",
        ctaLabel: "Lihat Katalog Diktat",
        targetUrl: "/?category=MODUL_DIKTAT",
        campusId: undip.id,
        isActive: true,
      },
      {
        partnerName: "Toko Buku Akademika Nusantara",
        title: "Diskon 15% Buku Baru & Alat Tulis jika Stok Preloved Kosong",
        subtitle: "Partner resmi toko buku kampus untuk buku referensi edisi terbaru & perlengkapan praktikum.",
        badgeText: "Partner Toko Buku",
        promoCode: "BUKULOOP15",
        ctaLabel: "Cari Buku Teks",
        targetUrl: "/?category=BUKU_TEKS",
        campusId: null,
        isActive: true,
      },
    ],
  });

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
