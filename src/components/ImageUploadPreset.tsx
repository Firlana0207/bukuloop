import React from "react";
import { SafeImage } from "./SafeImage";
import { Upload, Link as LinkIcon } from "lucide-react";

interface ImageUploadPresetProps {
  category: string;
  images: {
    FRONT: string;
    BACK_SPINE: string;
    INSIDE_PAGES: string;
  };
  onChange: (images: { FRONT: string; BACK_SPINE: string; INSIDE_PAGES: string }) => void;
}

export function ImageUploadPreset({ category, images, onChange }: ImageUploadPresetProps) {
  const isBook = category === "BUKU_TEKS" || category === "MODUL_DIKTAT";

  const presets = isBook
    ? [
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
      ]
    : [
        {
          key: "FRONT" as const,
          title: "1. Tampak Depan / Utama",
          desc: "Foto bagian utama barang secara jelas dari depan.",
          defaultUrl: "/images/presets/kalkulator-front.svg",
        },
        {
          key: "BACK_SPINE" as const,
          title: "2. Tampak Belakang / Samping",
          desc: "Foto bagian belakang, sisi samping, atau label spesifikasi.",
          defaultUrl: "/images/presets/kalkulator-back.svg",
        },
        {
          key: "INSIDE_PAGES" as const,
          title: "3. Detail Kelengkapan & Kondisi",
          desc: "Foto kelengkapan aksesori, tombol, atau sudut pemakaian.",
          defaultUrl: "/images/presets/kalkulator-inside.svg",
        },
      ];

  const handleFileChange = (key: "FRONT" | "BACK_SPINE" | "INSIDE_PAGES", e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("File harus berupa gambar (JPG, PNG, WEBP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 800;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.75);
        onChange({
          ...images,
          [key]: dataUrl,
        });
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {presets.map((preset) => {
        const currentUrl = images[preset.key] || preset.defaultUrl;
        const isBase64 = currentUrl.startsWith("data:image/");

        return (
          <div
            key={preset.key}
            className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-3 flex flex-col justify-between shadow-xs"
          >
            <div className="space-y-1">
              <h4 className="text-xs font-extrabold text-stone-900">{preset.title}</h4>
              <p className="text-[11px] text-stone-500 leading-tight">{preset.desc}</p>
            </div>

            <div className="aspect-[4/3] rounded-xl bg-white border border-stone-200 overflow-hidden shadow-xs relative group">
              <SafeImage
                src={currentUrl}
                alt={preset.title}
                className="w-full h-full object-cover"
              />
              {isBase64 && (
                <div className="absolute top-2 right-2 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                  Terkumpul ✓
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              {/* Primary Upload Button */}
              <label className="cursor-pointer w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-2">
                <Upload className="w-4 h-4 shrink-0" />
                <span>Pilih / Upload Foto</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(preset.key, e)}
                  className="hidden"
                />
              </label>

              {/* Secondary Preset/URL Option */}
              <div className="space-y-1 pt-1 border-t border-stone-200/60">
                <details className="group/details">
                  <summary className="text-[10px] font-bold text-stone-500 hover:text-stone-800 cursor-pointer flex items-center gap-1 select-none">
                    <LinkIcon className="w-3 h-3" />
                    <span>Gunakan Preset / URL Eksternal</span>
                  </summary>
                  <div className="mt-1.5 space-y-1">
                    <input
                      type="text"
                      value={currentUrl}
                      placeholder="https://... atau /images/..."
                      onChange={(e) =>
                        onChange({
                          ...images,
                          [preset.key]: e.target.value,
                        })
                      }
                      className="w-full px-2.5 py-1.5 bg-white text-xs font-mono rounded-lg border border-stone-300 focus:border-emerald-500 outline-none"
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] text-stone-400">Atau pilih preset default:</span>
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...images,
                            [preset.key]: preset.defaultUrl,
                          })
                        }
                        className="text-[9px] text-emerald-600 hover:underline font-bold"
                      >
                        Reset Preset
                      </button>
                    </div>
                  </div>
                </details>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
