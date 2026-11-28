import React from "react";
import Link from "next/link";
import { Store, Printer, Tag, ArrowRight } from "lucide-react";

export interface PromoBannerData {
  id: string;
  partnerName: string;
  title: string;
  subtitle: string;
  badgeText: string;
  promoCode: string;
  ctaLabel: string;
  targetUrl: string;
}

interface PromoBannerCardProps {
  banner: PromoBannerData;
}

export function PromoBannerCard({ banner }: PromoBannerCardProps) {
  const isPrinting = banner.partnerName.toLowerCase().includes("cetak") || banner.partnerName.toLowerCase().includes("fotokopi");
  const Icon = isPrinting ? Printer : Store;

  return (
    <div className="bg-gradient-to-r from-teal-900 via-emerald-900 to-stone-900 text-white rounded-2xl p-5 sm:p-6 border border-teal-700/50 shadow-md relative overflow-hidden my-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">
            <Icon className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-400 text-stone-950 uppercase tracking-wider">
                {banner.badgeText}
              </span>
              <span className="text-xs text-teal-200 font-semibold">{banner.partnerName}</span>
            </div>

            <h3 className="font-extrabold text-white text-base sm:text-lg leading-snug">
              {banner.title}
            </h3>
            <p className="text-xs text-teal-100/80 max-w-xl">
              {banner.subtitle}
            </p>

            <div className="pt-1 flex items-center gap-2 text-xs">
              <span className="text-stone-300">Kode Promo Kampus:</span>
              <code className="px-2 py-0.5 rounded bg-black/40 text-amber-300 font-mono font-bold tracking-wider border border-amber-400/30">
                {banner.promoCode}
              </code>
            </div>
          </div>
        </div>

        <Link
          href={banner.targetUrl}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-xs transition-colors shrink-0 shadow-sm"
        >
          <span>{banner.ctaLabel}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
