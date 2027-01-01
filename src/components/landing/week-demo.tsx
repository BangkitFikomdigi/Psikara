"use client";

import { useState } from "react";
import { MOODS } from "@/lib/moods";
import { cn } from "@/lib/utils";
import { MoodFace } from "./fishbowl";

const WEEK = [
  { day: "Senin", mood: MOODS[2], note: "Kuliah biasa saja. Pulang langsung tidur." },
  { day: "Selasa", mood: MOODS[3], note: "Revisi lagi. Rasanya tidak selesai-selesai." },
  { day: "Rabu", mood: MOODS[4], note: "Begadang, lalu telat masuk kelas pagi." },
  { day: "Kamis", mood: MOODS[3], note: "Masih capek, tapi sempat makan bareng teman." },
  { day: "Jumat", mood: MOODS[1], note: "Tugas terkumpul. Lega sekali." },
  { day: "Sabtu", mood: MOODS[0], note: "Jalan pagi, lalu masak bareng keluarga." },
  { day: "Minggu", mood: MOODS[1], note: "Istirahat. Siap untuk minggu depan." },
];

export function WeekDemo() {
  const [active, setActive] = useState(2);
  const current = WEEK[active];

  return (
    <div>
      <div role="group" aria-label="Pilih hari untuk membaca catatannya" className="grid grid-cols-7 gap-1.5 sm:gap-3">
        {WEEK.map((d, i) => (
          <button
            key={d.day}
            type="button"
            aria-pressed={i === active}
            aria-label={`${d.day}: ${d.mood.label}`}
            onClick={() => setActive(i)}
            className="group rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            <span className="flex h-64 items-end sm:h-80">
              <span
                className={cn(
                  "flex w-full justify-center rounded-t-[1.25rem] pt-2 text-ink transition-opacity duration-200 sm:rounded-t-[2rem] sm:pt-4",
                  i === active ? "opacity-100" : "opacity-40 group-hover:opacity-70"
                )}
                style={{ height: `${12 + d.mood.score * 9.5}%`, backgroundColor: d.mood.color }}
              >
                <MoodFace score={d.mood.score} className="h-8 w-8 sm:h-12 sm:w-12" />
              </span>
            </span>
            <span className={cn("mt-3 block text-sm sm:text-base", i === active ? "font-bold text-ink" : "text-ink/70")}>
              <span className="sm:hidden">{d.day.slice(0, 3)}</span>
              <span className="hidden sm:inline">{d.day}</span>
            </span>
          </button>
        ))}
      </div>
      <div aria-live="polite" className="mt-8 min-h-[7rem] sm:min-h-[5.5rem]">
        <p className="max-w-3xl text-balance text-2xl font-semibold leading-snug text-ink sm:text-3xl">{current.note}</p>
        <p className="mt-2 text-base text-ink/70">
          {current.day}, {current.mood.label.toLowerCase()}. Minggu ini hanya contoh.
        </p>
      </div>
    </div>
  );
}
