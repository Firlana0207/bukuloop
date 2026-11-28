import React, { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CreateListingForm } from "@/components/CreateListingForm";

export default function CreateListingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-8 w-full">
        <Suspense fallback={<div className="py-20 text-center text-stone-500">Memuat formulir...</div>}>
          <CreateListingForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
