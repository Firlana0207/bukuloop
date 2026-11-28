"use client";

import React, { useState } from "react";
import { ProductIllustration } from "./ProductIllustration";

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  courseCode?: string;
  title?: string;
  category?: string;
  angle?: string;
}

export function SafeImage({
  src,
  alt,
  className = "w-full h-full object-cover",
  courseCode = "MK",
  title = "",
  category = "TEXTBOOK",
  angle = "FRONT",
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  const isPresetPath = src && (src.startsWith("/images/") || src.startsWith("images/"));
  const isUploadedImage = src && !isPresetPath && (src.startsWith("http") || src.startsWith("data:") || src.startsWith("/uploads/"));

  if (!isUploadedImage || hasError) {
    return (
      <div className={`relative bg-stone-100/90 flex items-center justify-center p-4 sm:p-6 overflow-hidden ${className}`}>
        <div className="relative w-full max-w-[240px] aspect-[1/1.3] rounded-2xl overflow-hidden shadow-xl transition-all transform hover:scale-[1.02]">
          <ProductIllustration
            category={category}
            courseCode={courseCode}
            title={title || alt}
            angle={angle}
            className="w-full h-full"
          />
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setHasError(true)}
    />
  );
}
