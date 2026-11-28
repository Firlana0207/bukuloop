import React, { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import RegisterClient from "./RegisterClient";

async function RegisterLoader() {
  const campuses = await prisma.campus.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      shortName: true,
    },
  });

  return <RegisterClient campuses={campuses} />;
}

export default function RegisterPage() {
  return (
    <div className="flex-1 max-w-lg mx-auto px-4 py-16 w-full flex flex-col justify-center">
      <Suspense
        fallback={
          <div className="bg-white rounded-3xl p-8 border border-stone-200 shadow-sm text-center text-stone-500 text-sm py-12">
            Memuat formulir pendaftaran...
          </div>
        }
      >
        <RegisterLoader />
      </Suspense>
    </div>
  );
}
