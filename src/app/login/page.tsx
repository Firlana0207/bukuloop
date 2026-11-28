import React, { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import LoginClient from "./LoginClient";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
      <Navbar />
      <main className="flex-1 max-w-md mx-auto px-4 py-16 w-full flex flex-col justify-center">
        <Suspense
          fallback={
            <div className="bg-white rounded-3xl p-8 border border-stone-200 shadow-sm text-center text-stone-500 text-sm py-12">
              Memuat halaman masuk...
            </div>
          }
        >
          <LoginClient />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
