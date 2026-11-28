import React from "react";
import { Calculator, Stethoscope, ShieldCheck, FileText, Layers, Sparkles, Glasses } from "lucide-react";

interface ProductIllustrationProps {
  category?: string;
  courseCode?: string;
  title?: string;
  angle?: "FRONT" | "BACK_SPINE" | "INSIDE_PAGES" | string;
  className?: string;
}

export function ProductIllustration({
  category = "TEXTBOOK",
  courseCode = "MK",
  title = "Preloved Kuliah",
  angle = "FRONT",
  className = "w-full h-full",
}: ProductIllustrationProps) {
  const isCalculator =
    category === "ELECTRONICS" ||
    title.toLowerCase().includes("kalkulator") ||
    title.toLowerCase().includes("casio");

  const isLabGear =
    category === "LAB_GEAR" ||
    title.toLowerCase().includes("jas lab") ||
    title.toLowerCase().includes("alat") ||
    title.toLowerCase().includes("kacamata");

  const isBack = angle === "BACK_SPINE";
  const isInside = angle === "INSIDE_PAGES";

  // 1. CALCULATOR / ELECTRONICS ILLUSTRATION
  if (isCalculator) {
    return (
      <div className={`relative bg-stone-900 text-stone-100 flex flex-col justify-between p-4 sm:p-5 overflow-hidden shadow-inner ${className}`}>
        {/* Top LCD Display */}
        <div className="bg-emerald-950 border border-emerald-800/80 rounded-lg p-2.5 text-right font-mono text-emerald-400 text-xs shadow-inner">
          <div className="text-[9px] opacity-70 tracking-widest flex justify-between">
            <span>{courseCode}</span>
            <span>{isInside ? "SLIDE CASE / COVER" : isBack ? "BATTERY COMPARTMENT" : "FX-991EX"}</span>
          </div>
          <div className="font-bold text-sm sm:text-base tracking-wider mt-0.5 truncate text-emerald-300">
            {isInside ? "OK • 100% WORKING" : isBack ? "CR2032 x 1 DUAL POWER" : "STAT = 1.964"}
          </div>
        </div>

        {/* Keypad Grid or Slide Case view */}
        {isInside ? (
          <div className="my-auto py-3 px-2 bg-stone-800/80 rounded-xl border border-stone-700 text-center space-y-2">
            <Calculator className="w-8 h-8 text-amber-400 mx-auto" />
            <p className="text-[10px] text-stone-300 font-medium">Tutup pelindung geser & tombol empuk tidak macet</p>
          </div>
        ) : isBack ? (
          <div className="my-auto py-4 px-3 bg-stone-800 rounded-xl border border-stone-700/80 space-y-2 text-center">
            <div className="w-12 h-6 mx-auto bg-stone-900 rounded border border-stone-600 flex items-center justify-center">
              <span className="text-[8px] font-mono text-stone-400">SLIDE LOCK</span>
            </div>
            <p className="text-[9px] text-stone-400 font-mono">PT. CASIO INDONESIA • MADE IN THAILAND</p>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-1.5 my-auto py-2 px-1">
            {Array.from({ length: 16 }).map((_, i) => (
              <div
                key={i}
                className={`h-4 rounded bg-stone-800 border border-stone-700 flex items-center justify-center text-[8px] font-mono ${
                  i < 4 ? "bg-amber-600/70 text-white font-bold" : "text-stone-300"
                }`}
              >
                {["SHIFT", "ALPHA", "MODE", "CALC", "7", "8", "9", "DEL", "4", "5", "6", "×", "1", "2", "3", "+"][i]}
              </div>
            ))}
          </div>
        )}

        {/* Footer info */}
        <div className="pt-2 border-t border-stone-800 flex items-center justify-between">
          <span className="text-[9px] font-black uppercase tracking-wider text-amber-400 truncate max-w-[140px]">
            {title}
          </span>
          <span className="text-[8px] font-mono text-stone-400">
            {isInside ? "FOTO 3: DETAIL KONDISI" : isBack ? "FOTO 2: TAMPAK BELAKANG" : "FOTO 1: TAMPAK DEPAN"}
          </span>
        </div>
      </div>
    );
  }

  // 2. LAB GEAR / LAB COAT ILLUSTRATION
  if (isLabGear) {
    return (
      <div className={`relative bg-gradient-to-br from-stone-50 via-white to-stone-200 text-stone-800 flex flex-col justify-between p-4 sm:p-5 overflow-hidden shadow-inner ${className}`}>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 pb-2">
          <span className="px-2 py-0.5 rounded text-[9px] font-mono font-black bg-stone-900 text-white uppercase tracking-wider">
            {courseCode}
          </span>
          <Glasses className="w-4 h-4 text-emerald-600" />
        </div>

        {/* Lab Coat Silhouette */}
        <div className="my-auto text-center space-y-2 px-4 py-2">
          {/* SVG Lab Coat Vector Silhouette */}
          <div className="w-20 h-24 mx-auto bg-white border-2 border-stone-300 rounded-t-xl rounded-b-md shadow-sm relative flex flex-col items-center pt-2">
            {/* Lapel collar */}
            <div className="w-8 h-4 border-b-2 border-l-2 border-r-2 border-stone-300 bg-stone-100 rounded-b" />
            {/* Center buttons */}
            <div className="absolute top-8 bottom-2 w-0.5 bg-stone-300 flex flex-col justify-around items-center">
              <div className="w-1.5 h-1.5 rounded-full bg-stone-400" />
              <div className="w-1.5 h-1.5 rounded-full bg-stone-400" />
              <div className="w-1.5 h-1.5 rounded-full bg-stone-400" />
            </div>
            {/* Pocket left */}
            <div className="absolute left-3 top-10 w-4 h-4 border border-stone-300 rounded-sm bg-stone-50 flex items-start justify-center pt-0.5">
              <div className="w-0.5 h-3 bg-blue-600 rounded-full" />
            </div>
            {isInside && (
              <div className="absolute inset-0 bg-emerald-950/10 backdrop-blur-[0.5px] rounded flex items-center justify-center">
                <span className="px-1.5 py-0.5 bg-white text-emerald-800 font-bold text-[8px] rounded shadow border border-emerald-200">
                  KOTUN DRILL • BERSIH
                </span>
              </div>
            )}
            {isBack && (
              <div className="absolute inset-0 bg-stone-900/5 rounded flex flex-col items-center justify-center">
                <div className="w-10 h-0.5 bg-stone-400 mb-2" />
                <span className="text-[7px] font-mono text-stone-500 font-bold">BACK BELT STRAP</span>
              </div>
            )}
          </div>

          <h4 className="font-black text-xs sm:text-sm tracking-tight text-stone-900 line-clamp-1">
            {title}
          </h4>
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-stone-200 flex items-center justify-between">
          <span className="text-[8px] font-black uppercase tracking-wider text-emerald-800">
            {isInside ? "FOTO 3: DETAIL KONDISI" : isBack ? "FOTO 2: TAMPAK BELAKANG" : "FOTO 1: TAMPAK DEPAN"}
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
        </div>
      </div>
    );
  }

  // 3. BOOK / TEXTBOOK ILLUSTRATION (FRONT, BACK_SPINE, INSIDE_PAGES)
  return (
    <div
      className={`relative bg-gradient-to-br ${
        isInside
          ? "from-amber-50 via-white to-stone-100 text-stone-900 border border-stone-300"
          : isBack
          ? "from-teal-950 via-emerald-950 to-stone-900 text-white shadow-xl"
          : "from-emerald-900 via-teal-900 to-stone-900 text-white shadow-xl"
      } flex flex-col justify-between p-4 sm:p-5 overflow-hidden shadow-inner ${className}`}
    >
      {/* Spine / Binding Effect */}
      {isInside ? (
        <div className="absolute left-0 top-0 bottom-0 w-4 bg-stone-200 border-r border-stone-300 flex items-center justify-center">
          <div className="w-1 h-12 rounded-full bg-stone-400/50" />
        </div>
      ) : (
        <div className="absolute left-0 top-0 bottom-0 w-3 bg-emerald-950/90 border-r border-emerald-700/50" />
      )}

      {/* Top Header inside book */}
      <div className="relative z-10 flex items-center justify-between pl-3">
        <span
          className={`px-2 py-0.5 rounded text-[9px] font-mono font-black ${
            isInside ? "bg-stone-900 text-emerald-300" : "bg-amber-400 text-stone-950"
          } uppercase tracking-wider`}
        >
          {courseCode}
        </span>
        {isInside ? (
          <FileText className="w-3.5 h-3.5 text-stone-400" />
        ) : isBack ? (
          <Layers className="w-3.5 h-3.5 text-emerald-400" />
        ) : (
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
        )}
      </div>

      {/* Center Body Content */}
      <div className="relative z-10 my-auto pl-3 pr-1 py-2 text-left space-y-2">
        {isInside ? (
          <div className="space-y-1.5 opacity-80">
            <div className="w-full h-1.5 bg-stone-300 rounded-full" />
            <div className="w-4/5 h-1.5 bg-emerald-500/40 rounded-full" />
            <div className="w-full h-1.5 bg-stone-300 rounded-full" />
            <div className="w-5/6 h-1.5 bg-amber-400/60 rounded-full" />
          </div>
        ) : isBack ? (
          <div className="space-y-3 pl-1">
            <div className="w-16 h-12 bg-white/10 rounded border border-white/20 p-1 flex items-center justify-center">
              <div className="w-full h-6 bg-white/40 rounded-sm" />
            </div>
            <p className="text-[10px] text-emerald-200/80 font-mono">ISBN 978-602-x</p>
          </div>
        ) : (
          <h4 className="font-black text-xs sm:text-sm tracking-tight leading-snug line-clamp-3 drop-shadow">
            {title}
          </h4>
        )}
      </div>

      {/* Bottom Footer */}
      <div className="relative z-10 pl-3 pt-2 border-t border-stone-500/20 flex items-center justify-between">
        <span
          className={`text-[8px] sm:text-[9px] font-black uppercase tracking-wider ${
            isInside ? "text-stone-600" : "text-emerald-300"
          }`}
        >
          {angle === "BACK_SPINE"
            ? "FOTO 2: BELAKANG & PUNGGUNG"
            : angle === "INSIDE_PAGES"
            ? "FOTO 3: HALAMAN DALAM"
            : "FOTO 1: SAMPUL DEPAN"}
        </span>
        <ShieldCheck className={`w-3 h-3 ${isInside ? "text-stone-500" : "text-emerald-400"}`} />
      </div>
    </div>
  );
}
