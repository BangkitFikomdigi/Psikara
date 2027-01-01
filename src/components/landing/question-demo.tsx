"use client";

import { useState } from "react";
import { options, tests } from "@/lib/screening-data";
import { cn } from "@/lib/utils";

const test = tests.phq9;
const question = test.questions[3];
const maxScore = test.questions.length * 3;

export function QuestionDemo() {
  const [value, setValue] = useState<number | null>(null);

  return (
    <fieldset>
      <legend className="max-w-2xl text-balance text-2xl font-semibold leading-snug text-ink sm:text-3xl">
        Dalam 2 minggu terakhir, seberapa sering kamu merasa lelah atau kurang bertenaga?
      </legend>
      <div className="mt-7 grid gap-2.5">
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              "flex min-h-[3.5rem] cursor-pointer items-center gap-4 rounded-xl px-5 py-3 text-lg transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary",
              value === o.value ? "bg-primary font-semibold text-white" : "bg-white text-ink hover:bg-primary-lighter"
            )}
          >
            <input
              type="radio"
              name="contoh-phq9"
              aria-label={`${question}: ${o.label}`}
              checked={value === o.value}
              onChange={() => setValue(o.value)}
              className="h-5 w-5 shrink-0 accent-[#0a1a2e]"
            />
            {o.label}
          </label>
        ))}
      </div>
      <p aria-live="polite" className="mt-5 min-h-[3.5rem] max-w-xl text-base leading-relaxed text-ink/75">
        {value === null
          ? "Pilih jawaban untuk melihat nilainya. Jawaban contoh ini tidak disimpan."
          : `Jawaban ini bernilai ${value}. Skor PHQ-9 menjumlahkan ${test.questions.length} jawaban, dari 0 sampai ${maxScore}. Satu jawaban saja belum berarti apa-apa.`}
      </p>
    </fieldset>
  );
}
