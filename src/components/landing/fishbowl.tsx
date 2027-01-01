import { useId } from "react";
import type { Mood } from "@/lib/moods";

export type Layer = { id: number | string; mood: Mood };

/** Jumlah lapisan yang muat di akuarium. Lebih dari ini, lapisan terlama keluar. */
export const MAX_LAYERS = 9;

const FLOOR = 392;
const BAND = 35;

// Lingkaran dengan bagian atas terpotong: mulut akuarium.
const BOWL = "M100.5 60 A180 180 0 1 0 299.5 60 Z";
const WAVE =
  "M-100 0 Q-75 -7 -50 0 T0 0 T50 0 T100 0 T150 0 T200 0 T250 0 T300 0 T350 0 T400 0 T450 0 T500 0 V420 H-100 Z";

const MOUTH = {
  up: "M172 236 Q200 264 228 236",
  flat: "M178 244 H222",
  down: "M174 254 Q200 230 226 254",
};

/** Akuarium mood: satu lapisan warna per catatan, yang terlama di dasar. */
export function Fishbowl({ layers, label, className }: { layers: Layer[]; label: string; className?: string }) {
  const clip = useId();
  const score = layers[layers.length - 1]?.mood.score ?? 5;
  const mouth = score >= 7 ? MOUTH.up : score >= 5 ? MOUTH.flat : MOUTH.down;

  return (
    <svg viewBox="12 48 376 348" role="img" aria-label={label} className={className}>
      <defs>
        <clipPath id={clip}>
          <path d={BOWL} />
        </clipPath>
      </defs>
      <path d={BOWL} fill="#f4fafd" />
      <g clipPath={`url(#${clip})`}>
        {/* Lapisan terbaru digambar paling belakang supaya naik dari balik lapisan lama. */}
        {layers
          .map((layer, i) => ({ ...layer, y: FLOOR - (i + 1) * BAND }))
          .reverse()
          .map(({ id, mood, y }) => (
            <g key={id} className="bowl-layer" style={{ transform: `translateY(${y}px)` }}>
              <path
                d={WAVE}
                fill={mood.color}
                className="bowl-wave"
                style={{ animationDelay: `${(String(id).charCodeAt(0) % 5) * -1.7}s` }}
              />
            </g>
          ))}
      </g>
      <g stroke="#0a1a2e" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <g className="bowl-eyes" fill="#0a1a2e" stroke="none">
          <circle cx="160" cy="204" r="9" />
          <circle cx="240" cy="204" r="9" />
        </g>
        <path d={mouth} strokeWidth="7" />
      </g>
      {/* Pantulan pada kaca dan bibir akuarium */}
      <path d="M52 150 A160 160 0 0 0 48 262" stroke="#fff" strokeWidth="11" strokeLinecap="round" fill="none" opacity=".75" />
      <path d={BOWL} fill="none" stroke="#fff" strokeWidth="7" />
      <path d="M92 60 H308" stroke="#fff" strokeWidth="15" strokeLinecap="round" />
    </svg>
  );
}

/** Wajah kecil satu warna untuk tombol pilihan mood. */
export function MoodFace({ score, className }: { score: number; className?: string }) {
  const d =
    score >= 9 ? "M10 18.5 Q16 27 22 18.5 Z"
    : score >= 7 ? "M10.5 19 Q16 24.5 21.5 19"
    : score >= 5 ? "M11 21 H21"
    : score >= 3 ? "M11 22.5 Q16 18 21 22.5"
    : "M9.5 24 Q16 16 22.5 24";
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <circle cx="11" cy="13" r="1.9" fill="currentColor" />
      <circle cx="21" cy="13" r="1.9" fill="currentColor" />
      <path d={d} fill={score >= 9 ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
