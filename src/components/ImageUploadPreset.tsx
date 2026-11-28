import React from "react";
import { SafeImage } from "./SafeImage";

interface ImageUploadPresetProps {
  images: {
    FRONT: string;
    BACK_SPINE: string;
    INSIDE_PAGES: string;
  };
  onChange: (images: { FRONT: string; BACK_SPINE: string; INSIDE_PAGES: string }) => void;
}

export function ImageUploadPreset({ images, onChange }: ImageUploadPresetProps) {
  const presets = [
    {
      key: "FRONT" as const,
      title: "1. Sampul Depan (Cover)",
      desc: "Menampilkan judul & pengarang dengan jelas.",
      defaultUrl: "/images/presets/ekonomi-front.svg",
    },
    {
      key: "BACK_SPINE" as const,
      title: "2. Punggung & Belakang Buku",
      desc: "Memperlihatkan ketebalan dan kondisi jilid.",
      defaultUrl: "/images/presets/ekonomi-back.svg",
    },
    {
      key: "INSIDE_PAGES" as const,
      title: "3. Kondisi Halaman Dalam",
      desc: "Menunjukkan coretan stabilo atau halaman bersih.",
      defaultUrl: "/images/presets/ekonomi-inside.svg",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {presets.map((preset) => {
        const currentUrl = images[preset.key] || preset.defaultUrl;
        return (
          <div
            key={preset.key}
            className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-3 flex flex-col justify-between"
          >
            <div className="space-y-1">
              <h4 className="text-xs font-extrabold text-stone-900">{preset.title}</h4>
              <p className="text-[11px] text-stone-500 leading-tight">{preset.desc}</p>
            </div>

            <div className="aspect-[4/3] rounded-xl bg-white border border-stone-200 overflow-hidden shadow-xs relative">
              <SafeImage
                src={currentUrl}
                alt={preset.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-stone-600 uppercase">
                URL Gambar / Preset
              </label>
              <input
                type="text"
                value={currentUrl}
                onChange={(e) =>
                  onChange({
                    ...images,
                    [preset.key]: e.target.value,
                  })
                }
                className="w-full px-2.5 py-1.5 bg-white text-xs font-mono rounded-lg border border-stone-300 focus:border-emerald-500 outline-none"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
