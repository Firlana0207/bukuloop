import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validators";
import {
  hashPassword,
  extractCampusDomain,
  inferCampusNameFromDomain,
  setSessionCookie,
  normalizeWhatsApp,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    let body: any = {};
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      body = await request.json();
    } else if (contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      body = {
        name: formData.get("name"),
        email: formData.get("email"),
        password: formData.get("password"),
        faculty: formData.get("faculty"),
        major: formData.get("major"),
        semester: formData.get("semester"),
        whatsapp: formData.get("whatsapp"),
        campusId: formData.get("campusId"),
      };
    } else {
      try {
        body = await request.json();
      } catch {
        const formData = await request.formData();
        body = {
          name: formData.get("name"),
          email: formData.get("email"),
          password: formData.get("password"),
          faculty: formData.get("faculty"),
          major: formData.get("major"),
          semester: formData.get("semester"),
          whatsapp: formData.get("whatsapp"),
          campusId: formData.get("campusId"),
        };
      }
    }

    const result = registerSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: "Validasi gagal", errors: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { email, name, password, faculty, major, semester, whatsapp } = result.data;

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "Email sudah terdaftar. Silakan login." },
        { status: 400 }
      );
    }

    const domain = extractCampusDomain(email);
    let campus = await prisma.campus.findUnique({
      where: { emailDomain: domain },
    });

    if (!campus) {
      const info = inferCampusNameFromDomain(domain);
      campus = await prisma.campus.create({
        data: {
          name: info.name,
          shortName: info.shortName,
          emailDomain: domain,
          city: "Indonesia",
        },
      });

      // Also create a default COD Point for newly inferred campus
      await prisma.codPoint.create({
        data: {
          name: `Perpustakaan Utama ${campus.shortName}`,
          area: "Lobi Gedung Utama / Student Center",
          openHours: "08.00 - 17.00 WIB",
          notes: "Titik COD default kampus.",
          campusId: campus.id,
        },
      });
    }

    const passwordHash = await hashPassword(password);

    const newUser = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        passwordHash,
        faculty,
        major,
        semester,
        whatsapp: normalizeWhatsApp(whatsapp),
        isVerified: true, // Email domain validation automatically verifies user campus status
        campusId: campus.id,
      },
      select: {
        id: true,
        name: true,
        email: true,
        faculty: true,
        major: true,
        semester: true,
        isVerified: true,
        campus: {
          select: {
            id: true,
            name: true,
            shortName: true,
          },
        },
      },
    });

    await setSessionCookie(newUser.id);

    return NextResponse.json(
      {
        message: "Registrasi berhasil! Kamu telah terverifikasi sebagai mahasiswa.",
        user: newUser,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan server saat registrasi." },
      { status: 500 }
    );
  }
}
