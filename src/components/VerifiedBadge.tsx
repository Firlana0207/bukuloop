import React from "react";
import { CheckCircle2 } from "lucide-react";

interface VerifiedBadgeProps {
  campusShortName?: string;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

export function VerifiedBadge({
  campusShortName,
  size = "md",
  showLabel = true,
}: VerifiedBadgeProps) {
  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs gap-1",
    md: "px-2.5 py-1 text-xs gap-1.5 font-medium",
    lg: "px-3 py-1.5 text-sm gap-2 font-medium",
  };

  const iconSizes = {
    sm: "w-3 h-3",
    md: "w-3.5 h-3.5",
    lg: "w-4 h-4",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80 shadow-xs ${sizeClasses[size]}`}
      title="Mahasiswa Terverifikasi Email Kampus (.ac.id)"
    >
      <CheckCircle2 className={`${iconSizes[size]} text-emerald-600 fill-emerald-100 shrink-0`} />
      {showLabel && (
        <span>
          Mahasiswa Terverifikasi {campusShortName ? `(${campusShortName})` : ""}
        </span>
      )}
    </span>
  );
}
