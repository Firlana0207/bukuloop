import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { createListingSchema } from "@/lib/validators";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const q = searchParams.get("q")?.trim();
    const courseCode = searchParams.get("courseCode")?.trim().toUpperCase();
    const campusId = searchParams.get("campusId")?.trim();
    const semester = searchParams.get("semester");
    const category = searchParams.get("category")?.trim();
    const condition = searchParams.get("condition")?.trim();
    const sellerId = searchParams.get("sellerId")?.trim();
    const status = searchParams.get("status")?.trim() || "AVAILABLE";

    const where: any = {};

    if (status !== "ALL") {
      where.status = status;
    }

    if (sellerId) {
      where.sellerId = sellerId;
    }

    if (campusId) {
      where.campusId = campusId;
    }

    if (courseCode) {
      where.courseCode = { contains: courseCode };
    }

    if (semester && !isNaN(Number(semester))) {
      where.semester = Number(semester);
    }

    if (category) {
      where.category = category;
    }

    if (condition) {
      where.condition = condition;
    }

    if (q) {
      where.OR = [
        { title: { contains: q } },
        { courseCode: { contains: q } },
        { courseName: { contains: q } },
        { description: { contains: q } },
      ];
    }

    const listings = await prisma.listing.findMany({
      where,
      orderBy: [
        { isHighlighted: "desc" },
        { createdAt: "desc" },
      ],
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            email: true,
            faculty: true,
            major: true,
            isVerified: true,
          },
        },
        campus: {
          select: {
            id: true,
            name: true,
            shortName: true,
          },
        },
        codPoint: {
          select: {
            id: true,
            name: true,
            area: true,
            openHours: true,
          },
        },
        images: {
          orderBy: { sortOrder: "asc" },
        },
      },
    });

    const promoBanners = await prisma.promoBanner.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ listings, promoBanners });
  } catch (error) {
    console.error("Get listings error:", error);
    return NextResponse.json(
      { message: "Gagal mengambil daftar barang." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { message: "Kamu harus login untuk membuat listing barang." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const result = createListingSchema.safeParse(body);

    if (!result.success) {
      const flattened = result.error.flatten();
      const fieldErrorsStr = Object.entries(flattened.fieldErrors)
        .map(([field, errs]) => `${field}: ${errs?.join(", ")}`)
        .join(" | ");
      console.error("Listing validation error:", fieldErrorsStr, body);
      return NextResponse.json(
        { message: `Validasi data listing gagal: ${fieldErrorsStr}`, errors: flattened.fieldErrors },
        { status: 400 }
      );
    }

    const {
      title,
      description,
      category,
      courseCode,
      courseName,
      faculty,
      semester,
      condition,
      price,
      originalPrice,
      campusId,
      codPointId,
      isHighlighted,
      qrisImage,
      images,
    } = result.data;

    const finalFaculty = faculty || user.faculty || "Umum";

    const imageCreateData = Array.isArray(images)
      ? images.map((img: any, idx: number) => ({
          angle: img.angle || (idx === 0 ? "FRONT" : idx === 1 ? "BACK_SPINE" : "INSIDE_PAGES"),
          url: img.url,
          sortOrder: img.sortOrder || idx + 1,
        }))
      : [
          { angle: "FRONT", url: (images as any).FRONT, sortOrder: 1 },
          { angle: "BACK_SPINE", url: (images as any).BACK_SPINE, sortOrder: 2 },
          { angle: "INSIDE_PAGES", url: (images as any).INSIDE_PAGES, sortOrder: 3 },
        ];

    // Verify campus & codPoint exist
    const codPoint = await prisma.codPoint.findFirst({
      where: { id: codPointId, campusId },
    });

    if (!codPoint) {
      return NextResponse.json(
        { message: "Titik COD Kampus tidak valid untuk kampus yang dipilih." },
        { status: 400 }
      );
    }

    const newListing = await prisma.listing.create({
      data: {
        title,
        description,
        category,
        courseCode,
        courseName,
        faculty: finalFaculty,
        semester,
        condition,
        price,
        originalPrice,
        isHighlighted: !!isHighlighted,
        qrisImage: qrisImage || null,
        sellerId: user.id,
        campusId,
        codPointId,
        images: {
          create: imageCreateData,
        },
      },
      include: {
        images: true,
        seller: true,
        campus: true,
        codPoint: true,
      },
    });

    return NextResponse.json(
      { message: "Listing berhasil dibuat!", listing: newListing },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create listing error:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan server saat membuat listing." },
      { status: 500 }
    );
  }
}
