import React, { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CatalogClient } from "@/components/CatalogClient";

export default function CatalogPage() {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50/50 text-stone-900">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Suspense fallback={<div className="py-20 text-center text-stone-500">Memuat katalog preloved...</div>}>
          <CatalogClient />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
