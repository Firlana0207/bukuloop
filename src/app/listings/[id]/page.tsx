import React, { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ListingDetailClient } from "@/components/ListingDetailClient";

interface ListingDetailPageProps {
  params: Promise<{ id: string }>;
}

async function ListingDetailContent({ params }: ListingDetailPageProps) {
  const { id } = await params;
  const currentUser = await getSessionUser();

  const listing = await prisma.listing.findUnique({
    where: { id },
    include: {
      seller: {
        select: {
          id: true,
          name: true,
          email: true,
          faculty: true,
          major: true,
          semester: true,
          isVerified: true,
        },
      },
      campus: {
        include: {
          codPoints: {
            where: { isActive: true },
            orderBy: { name: "asc" },
          },
        },
      },
      codPoint: true,
      images: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!listing) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-stone-800">Barang preloved tidak ditemukan</h2>
        <Link href="/catalog" className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold">
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  return <ListingDetailClient listing={listing} currentUser={currentUser} />;
}

export default function ListingDetailPage({ params }: ListingDetailPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Suspense fallback={<div className="py-20 text-center text-stone-500">Memuat detail barang preloved...</div>}>
          <ListingDetailContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
