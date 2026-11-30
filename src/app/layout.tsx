import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import PageViewTracker from "@/components/PageViewTracker";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BukuLoop — Marketplace Preloved Buku & Perlengkapan Kuliah",
  description: "Platform jual-beli buku kuliah, diktat, dan alat praktikum antar mahasiswa terverifikasi (.ac.id) dengan sistem COD kampus tanpa ongkir.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <PageViewTracker />
        {children}
      </body>
    </html>
  );
}
