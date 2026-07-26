"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

export type MediaFile = { name: string; url: string };

export function useMedia() {
  const [files, setFiles] = useState<MediaFile[] | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(() => {
    api<{ files: MediaFile[] }>("/api/admin/media")
      .then((d) => setFiles(d.files.sort((a, b) => (a.name < b.name ? 1 : -1))))
      .catch((e) => setError(e.message));
  }, []);
  useEffect(load, [load]);
  return { files, error, load };
}

export function MediaPicker({ onPick, onClose }: { onPick: (url: string) => void; onClose: () => void }) {
  const { files } = useMedia();
  const siteImages = [
    "/images/hero-express-store.webp",
    "/images/about-city-night.webp",
    "/images/gallery-mart-opening.webp",
    "/images/gallery-ciq-2.webp",
    "/images/gallery-mart-4.webp",
    "/images/gallery-storefront-night-1.webp",
    "/images/gallery-jpo-1.webp",
    "/images/heritage-1970.webp",
    "/images/outlet-mall.webp",
    "/images/outlet-foodtruck.webp",
  ];
  const all = [...(files ?? []).map((f) => f.url), ...siteImages];

  return (
    <div className="lightbox !z-[10001]" onClick={onClose}>
      <div
        className="max-h-[80vh] w-full max-w-3xl overflow-y-auto border border-gold/25 bg-coal p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-xl text-bone">Choose an image</h3>
          <button onClick={onClose} aria-label="Close" className="text-gold hover:text-gold-bright">
            ✕
          </button>
        </div>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {all.map((url) => (
            <button
              key={url}
              onClick={() => onPick(url)}
              aria-label={`Select ${url.split("/").pop()}`}
              className="group border border-gold/15 hover:border-gold/60 transition-colors"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="aspect-[4/3] w-full object-cover" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
