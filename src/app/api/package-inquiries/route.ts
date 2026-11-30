import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { packageName, category, priceLabel, priceValue, applicantName, contact, notes } = body;

    if (!packageName || !applicantName || !contact || typeof priceValue !== "number") {
      return NextResponse.json(
        { error: "Data pengajuan tidak lengkap." },
        { status: 400 }
      );
    }

    const inquiry = await prisma.packageInquiry.create({
      data: {
        packageName,
        category: category || "B2C",
        priceLabel: priceLabel || "Rp0",
        priceValue: priceValue || 0,
        applicantName,
        contact,
        notes: notes || null,
      },
    });

    return NextResponse.json({ success: true, inquiry }, { status: 201 });
  } catch (error) {
    console.error("Error creating package inquiry:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan pengajuan paket." },
      { status: 500 }
    );
  }
}
