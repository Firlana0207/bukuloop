import React from "react";
import Link from "next/link";
import { MapPin, Sparkles } from "lucide-react";
import { formatRupiah, calcSavingsPercent, getConditionMeta } from "@/lib/constants";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { SafeImage } from "@/components/SafeImage";

interface ListingCardProps {
  listing: {
    id: string;
    title: string;
    courseCode: string;
    category: string;
    price: number;
    originalPrice: number;
    condition: string;
    isHighlighted: boolean;
    campus: {
      name: string;
      shortName: string;
    };
    codPoint: {
      name: string;
      area?: string | null;
    };
    seller: {
      name: string;
      isVerified: boolean;
      faculty: string;
    };
    images: Array<{
      url: string;
      angle: string;
    }>;
  };
}

export function ListingCard({ listing }: ListingCardProps) {
  const savingsPct = calcSavingsPercent(listing.price, listing.originalPrice);
  const conditionMeta = getConditionMeta(listing.condition);
  const frontImage =
    listing.images.find((img) => img.angle === "FRONT")?.url ||
    listing.images[0]?.url ||
    "";

  return (
    <Link
      href={`/listings/${listing.id}`}
      className="group bg-white rounded-2xl border border-slate-200/70 hover:border-emerald-500/60 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden relative"
    >
      <div className="relative aspect-[4/3] bg-slate-100/70 overflow-hidden">
        <SafeImage
          src={frontImage}
          alt={listing.title}
          courseCode={listing.courseCode}
          title={listing.title}
          category={listing.category}
          angle="FRONT"
          className="w-full h-full object-cover"
        />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/90 backdrop-blur-md text-slate-900 border border-slate-200/80 font-mono shadow-xs">
            {listing.courseCode}
          </span>
        </div>

        {listing.isHighlighted && (
          <div className="absolute top-3 right-3 z-10">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-600 text-white shadow-xs">
              <Sparkles className="w-3 h-3 fill-white" />
              Unggulan
            </span>
          </div>
        )}
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${conditionMeta.badgeClass}`}>
              {conditionMeta.label}
            </span>
            <span className="text-[11px] text-slate-400">
              • {listing.campus.shortName}
            </span>
          </div>

          <h3 className="font-semibold text-slate-900 text-sm group-hover:text-emerald-700 transition-colors line-clamp-2 leading-snug">
            {listing.title}
          </h3>
        </div>

        <div className="space-y-3 pt-3 border-t border-slate-100">
          <div className="flex items-baseline justify-between">
            <div>
              <div className="text-base font-extrabold text-slate-950">
                {formatRupiah(listing.price)}
              </div>
              {listing.originalPrice > listing.price && (
                <div className="text-[11px] text-slate-400 line-through">
                  ~{formatRupiah(listing.originalPrice)}
                </div>
              )}
            </div>

            {savingsPct > 0 && (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded">
                Hemat {savingsPct}%
              </span>
            )}
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 bg-slate-50/80 p-2 rounded-xl border border-slate-200/60">
            <div className="flex items-center gap-1.5 truncate">
              <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="truncate font-medium">{listing.codPoint.name}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
