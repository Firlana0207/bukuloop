import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const predefinedCampuses = [
      { name: "Universitas Diponegoro", shortName: "UNDIP", emailDomain: "undip.ac.id", city: "Semarang" },
      { name: "Universitas Negeri Semarang", shortName: "UNNES", emailDomain: "unnes.ac.id", city: "Semarang" },
      { name: "Universitas Dian Nuswantoro", shortName: "UDINUS", emailDomain: "dinus.ac.id", city: "Semarang" },
      { name: "Universitas Islam Sultan Agung", shortName: "UNISSULA", emailDomain: "unissula.ac.id", city: "Semarang" },
      { name: "Politeknik Negeri Semarang", shortName: "POLINES", emailDomain: "polines.ac.id", city: "Semarang" },
      { name: "UIN Walisongo Semarang", shortName: "UIN Walisongo", emailDomain: "walisongo.ac.id", city: "Semarang" },
      { name: "Universitas Katolik Soegijapranata", shortName: "UNIKA Soegijapranata", emailDomain: "unika.ac.id", city: "Semarang" },
      { name: "Universitas Semarang", shortName: "USM", emailDomain: "usm.ac.id", city: "Semarang" },
      { name: "Universitas Sebelas Maret", shortName: "UNS", emailDomain: "student.uns.ac.id", city: "Surakarta" },
      { name: "Universitas Muhammadiyah Surakarta", shortName: "UMS", emailDomain: "ums.ac.id", city: "Surakarta" },
      { name: "Universitas Jenderal Soedirman", shortName: "UNSOED", emailDomain: "mhs.unsoed.ac.id", city: "Purwokerto" },
      { name: "Universitas Gadjah Mada", shortName: "UGM", emailDomain: "ugm.ac.id", city: "Yogyakarta" },
      { name: "Universitas Indonesia", shortName: "UI", emailDomain: "ui.ac.id", city: "Depok" },
      { name: "Institut Teknologi Bandung", shortName: "ITB", emailDomain: "itb.ac.id", city: "Bandung" },
      { name: "Institut Pertanian Bogor", shortName: "IPB", emailDomain: "apps.ipb.ac.id", city: "Bogor" },
      { name: "Universitas Padjadjaran", shortName: "UNPAD", emailDomain: "mail.unpad.ac.id", city: "Bandung" },
      { name: "Universitas Airlangga", shortName: "UNAIR", emailDomain: "student.unair.ac.id", city: "Surabaya" },
      { name: "Institut Teknologi Sepuluh Nopember", shortName: "ITS", emailDomain: "student.its.ac.id", city: "Surabaya" },
      { name: "Universitas Brawijaya", shortName: "UB", emailDomain: "student.ub.ac.id", city: "Malang" },
      { name: "Telkom University", shortName: "Telkom University", emailDomain: "student.telkomuniversity.ac.id", city: "Bandung" },
      { name: "Universitas Bina Nusantara", shortName: "BINUS", emailDomain: "binus.ac.id", city: "Jakarta" },
    ];

    for (const c of predefinedCampuses) {
      await prisma.campus.upsert({
        where: { emailDomain: c.emailDomain },
        update: { name: c.name, shortName: c.shortName, city: c.city },
        create: c,
      });
    }

    const campuses = await prisma.campus.findMany({
      orderBy: { name: "asc" },
      include: {
        codPoints: {
          where: { isActive: true },
          orderBy: { name: "asc" },
        },
      },
    });

    return NextResponse.json({ campuses });
  } catch (error) {
    console.error("Fetch campuses error:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data kampus" },
      { status: 500 }
    );
  }
}
