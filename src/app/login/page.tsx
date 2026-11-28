import React, { Suspense } from "react";
import LoginClient from "./LoginClient";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-stone-500 text-sm">
          Memuat halaman masuk...
        </div>
      }
    >
      <LoginClient />
    </Suspense>
  );
}
