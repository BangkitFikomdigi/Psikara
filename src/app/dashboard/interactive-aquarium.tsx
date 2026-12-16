"use client";

import { useEffect, useRef, useState } from "react";

type MoodExpression = "senang" | "netral" | "sedih";

const DEFAULT_WATER_COLOR = "#7dd3fc"; // biru muda default
const MAX_KAPASITAS = 50;

// Posisi & kecepatan gelembung (statis supaya tidak beda antara server & client)
const BUBBLES = [
  { left: "14%", size: 6, delay: "0s", dur: "5.5s" },
  { left: "28%", size: 4, delay: "1.8s", dur: "4.6s" },
  { left: "46%", size: 7, delay: "0.9s", dur: "6.2s" },
  { left: "63%", size: 5, delay: "2.6s", dur: "5s" },
  { left: "78%", size: 4, delay: "3.4s", dur: "4.8s" },
  { left: "88%", size: 6, delay: "1.2s", dur: "6s" },
];

const WAVE_PATH = "M0 8 Q 25 0 50 8 T 100 8 T 150 8 T 200 8 V 20 H 0 Z";

export function InteractiveAquarium({
  totalMoods,
  lastMoodExpression,
  moodColors,
  showHint = true,
}: {
  totalMoods: number;
  /** Ekspresi wajah berdasarkan mood terakhir yang ditambahkan user */
  lastMoodExpression?: MoodExpression;
  /**
   * Warna tiap mood, urut dari PALING LAMA ke PALING BARU.
   * Tiap mood digambar sebagai lapisan warna sendiri di dalam air.
   */
  moodColors?: string[];
  /** Tampilkan tooltip ajakan saat hover. Default true. */
  showHint?: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  const [blink, setBlink] = useState(false);
  const [isDropping, setIsDropping] = useState(false);
  const [fill, setFill] = useState(0); // tinggi air (%), dianimasikan lewat CSS transition
  const prevRef = useRef<number | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Tinggi air + animasi tetesan.
  // Catatan: sebelumnya prevMoods ada di dependency effect sehingga timer langsung
  // dibersihkan (cleanup) dan air tidak pernah terisi + tetesan nyangkut. Sekarang pakai ref.
  useEffect(() => {
    if (!mounted) return;

    const target =
      totalMoods > 0 ? Math.max(25, Math.min((totalMoods / MAX_KAPASITAS) * 100, 100)) : 0;
    const prev = prevRef.current;
    prevRef.current = totalMoods;

    if (prev !== null && prev > 0 && totalMoods > prev) {
      setIsDropping(true);
      const t = setTimeout(() => {
        setIsDropping(false);
        setFill(target);
      }, 600);
      return () => clearTimeout(t);
    }

    setIsDropping(false);
    const raf = requestAnimationFrame(() => setFill(target)); // air naik pelan saat pertama muncul
    return () => cancelAnimationFrame(raf);
  }, [totalMoods, mounted]);

  // Kedipan mata berkala
  useEffect(() => {
    if (!mounted) return;
    let off: ReturnType<typeof setTimeout>;
    const interval = setInterval(() => {
      setBlink(true);
      off = setTimeout(() => setBlink(false), 180);
    }, 3200);
    return () => {
      clearInterval(interval);
      clearTimeout(off);
    };
  }, [mounted]);

  const expression: MoodExpression = lastMoodExpression ?? "netral";
  const lapisanWarna = moodColors && moodColors.length > 0 ? moodColors.slice(-MAX_KAPASITAS) : [];
  const warnaAtas = lapisanWarna.length > 0 ? lapisanWarna[lapisanWarna.length - 1] : DEFAULT_WATER_COLOR;
  const adaAir = totalMoods > 0;

  if (!mounted) return <div className="h-56 w-56" />;

  const mouthPath =
    expression === "senang"
      ? "M 7 4 Q 22 21 37 4"
      : expression === "sedih"
      ? "M 8 15 Q 22 1 36 15"
      : "M 10 8 L 34 8";

  return (
    <div className="group relative flex h-56 w-56 items-center justify-center drop-shadow-xl transition-transform duration-300 ease-out hover:scale-[1.04] active:scale-95">
      {/* TETESAN AIR JATUH */}
      {isDropping && (
        <div
          className="absolute top-2 z-40 h-3 w-3 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.6)]"
          style={{ animation: "dropWater 0.6s ease-in forwards", backgroundColor: warnaAtas }}
        />
      )}

      {/* BADAN KACA — BULAT */}
      <div className="relative flex h-56 w-56 items-end justify-center overflow-hidden rounded-full border-[4px] border-white/60 bg-gradient-to-b from-white/30 to-sky-50/40 shadow-[inset_0_0_25px_rgba(255,255,255,0.8)] backdrop-blur-md transition-shadow duration-300 group-hover:shadow-[inset_0_0_25px_rgba(255,255,255,0.8),0_0_0_6px_rgba(37,99,235,0.15)]">
        {/* AIR */}
        {adaAir && (
          <div
            className="absolute bottom-0 left-0 w-full"
            style={{ height: `${fill}%`, transition: "height 1400ms cubic-bezier(0.22, 1, 0.36, 1)" }}
          >
            {/* Ombak belakang */}
            <svg
              viewBox="0 0 200 20"
              preserveAspectRatio="none"
              className="aq-wave-back absolute left-0 h-[14px] w-[200%]"
              style={{ top: -12, fill: warnaAtas, opacity: 0.45 }}
              aria-hidden
            >
              <path d={WAVE_PATH} />
            </svg>
            {/* Ombak depan */}
            <svg
              viewBox="0 0 200 20"
              preserveAspectRatio="none"
              className="aq-wave-front absolute left-0 h-[14px] w-[200%]"
              style={{ top: -9, fill: warnaAtas, opacity: 0.9 }}
              aria-hidden
            >
              <path d={WAVE_PATH} />
            </svg>

            {/* Badan air: tiap mood = satu lapisan warna, terlama di bawah */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 flex flex-col-reverse">
                {lapisanWarna.map((warna, i) => (
                  <div
                    key={i}
                    className="w-full flex-1 transition-colors duration-500"
                    style={{ backgroundColor: warna, opacity: 0.92 }}
                  />
                ))}
              </div>

              {/* Kedalaman: terang di atas, gelap tipis di dasar */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-slate-900/15" />

              {/* Gelembung naik */}
              {BUBBLES.map((b, i) => (
                <span
                  key={i}
                  className="aq-bubble absolute bottom-0 rounded-full border border-white/70 bg-white/30"
                  style={{
                    left: b.left,
                    width: b.size,
                    height: b.size,
                    animationDelay: b.delay,
                    animationDuration: b.dur,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* WAJAH */}
        <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center gap-2">
          {expression === "senang" && (
            <>
              <span className="absolute left-1/2 top-1/2 h-2.5 w-3 -translate-x-[38px] -translate-y-[10px] rounded-full bg-pink-300/80 blur-[2px]" />
              <span className="absolute left-1/2 top-1/2 h-2.5 w-3 translate-x-[26px] -translate-y-[10px] rounded-full bg-pink-300/80 blur-[2px]" />
            </>
          )}

          {expression === "sedih" && (
            <div className="flex items-center gap-3">
              <span className="block h-[2.5px] w-4 -rotate-[18deg] translate-y-[3px] rounded-full bg-ink/60" />
              <span className="block h-[2.5px] w-4 rotate-[18deg] translate-y-[3px] rounded-full bg-ink/60" />
            </div>
          )}

          <div className="flex items-center gap-4">
            {expression === "senang" ? (
              <>
                {[0, 1].map((k) => (
                  <svg key={k} width="14" height="9" viewBox="0 0 14 9" fill="none" className={`transition-transform duration-150 ${blink ? "scale-y-[0.2]" : "scale-y-100"}`}>
                    <path d="M1 8 Q7 -1 13 8" stroke="#1e293b" strokeWidth="2.3" strokeLinecap="round" fill="none" />
                  </svg>
                ))}
              </>
            ) : (
              <>
                {[0, 1].map((k) => (
                  <span key={k} className={`relative block h-3 w-3 rounded-full bg-ink transition-transform duration-150 ${blink ? "scale-y-[0.1]" : "scale-y-100"}`}>
                    <span className="absolute left-[2.5px] top-[1.5px] h-1 w-1 rounded-full bg-white/85" />
                  </span>
                ))}
              </>
            )}
          </div>

          <svg width="44" height="20" viewBox="0 0 44 20" fill="none">
            <path
              d={mouthPath}
              stroke="#1e293b"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill={expression === "senang" ? "#1e293b" : "none"}
              fillOpacity={expression === "senang" ? 0.08 : 0}
            />
          </svg>
        </div>

        {/* PANTULAN CAHAYA DI KACA */}
        <div className="pointer-events-none absolute left-4 top-8 z-20 h-24 w-6 rotate-12 rounded-[50%] bg-white/50 blur-md" />
        <div className="pointer-events-none absolute right-6 top-14 z-20 h-12 w-4 -rotate-12 rounded-[50%] bg-white/40 blur-sm" />
      </div>

      {/* TOOLTIP HOVER */}
      {showHint && (
        <div className="pointer-events-none absolute bottom-2 z-40 rounded-full bg-ink/80 px-3 py-1 text-[11px] font-medium text-white opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100">
          {lastMoodExpression ? "Mood terakhirmu · klik untuk isi lagi" : "Klik untuk isi mood pertamamu"}
        </div>
      )}

      <style>{`
        @keyframes aqWave { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @keyframes aqWaveBack { from { transform: translateX(-50%); } to { transform: translateX(0); } }
        @keyframes aqBubble {
          0%   { transform: translateY(0) scale(0.8); opacity: 0; }
          15%  { opacity: 0.9; }
          100% { transform: translateY(-150px) scale(1.1); opacity: 0; }
        }
        .aq-wave-front { animation: aqWave 4.5s linear infinite; }
        .aq-wave-back  { animation: aqWaveBack 7s linear infinite; }
        .aq-bubble     { animation-name: aqBubble; animation-iteration-count: infinite; animation-timing-function: ease-in; }
        @media (prefers-reduced-motion: reduce) {
          .aq-wave-front, .aq-wave-back, .aq-bubble { animation: none; }
        }
      `}</style>
    </div>
  );
}
