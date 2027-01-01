"use client";

import { useRef, useState } from "react";
import { MOODS, type Mood } from "@/lib/moods";
import { Fishbowl, MoodFace, MAX_LAYERS, type Layer } from "./fishbowl";

const START: Layer[] = [3, 2, 3, 1, 0, 1].map((m, id) => ({ id, mood: MOODS[m] }));

export function MoodDemo() {
  const [layers, setLayers] = useState(START);
  const [picked, setPicked] = useState<Mood | null>(null);
  const nextId = useRef(START.length);

  function add(mood: Mood) {
    const id = nextId.current++;
    setLayers((old) => [...old, { id, mood }].slice(-MAX_LAYERS));
    setPicked(mood);
  }

  return (
    <div className="mx-auto w-full max-w-[40rem]">
      <Fishbowl
        layers={layers}
        label={`Akuarium berisi ${layers.length} lapisan warna. Lapisan teratas: ${layers[layers.length - 1].mood.label}.`}
        className="mx-auto block h-auto w-[min(100%,66svh)] min-w-[min(100%,15rem)]"
      />
      <div role="group" aria-label="Pilih mood untuk mengisi akuarium" className="mt-4 grid grid-cols-5 gap-1 sm:gap-3">
        {MOODS.map((m) => (
          <button
            key={m.key}
            type="button"
            onClick={() => add(m)}
            className="group flex min-w-0 flex-col items-center gap-1.5 [overflow-wrap:anywhere] rounded-xl py-1 text-center text-[0.8125rem] font-medium leading-tight text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:text-sm"
          >
            <span
              className="grid h-12 w-12 place-items-center rounded-full transition-transform duration-150 group-hover:-translate-y-1 group-active:translate-y-0 group-active:scale-95"
              style={{ backgroundColor: m.color }}
            >
              <MoodFace score={m.score} className="h-9 w-9" />
            </span>
            {m.label}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="mt-3 text-center text-sm text-ink/75">
        {picked ? `${picked.label} masuk sebagai lapisan teratas.` : "Coba pilih satu. Ini contoh, tidak disimpan."}
      </p>
    </div>
  );
}
