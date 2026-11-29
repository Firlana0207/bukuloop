import React, { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import PaketMitraClient from "./PaketMitraClient";

export const dynamic = "force-dynamic";

export default async function PaketMitraPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="flex-1 w-full">
        <Suspense fallback={<div className="py-20 text-center text-stone-500">Memuat informasi paket & kemitraan...</div>}>
          <PaketMitraClient />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
