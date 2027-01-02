"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { DayRecords, type JournalRecord, type MoodRecord } from "@/components/dashboard/day-records";
import { MoodFace } from "@/components/landing/fishbowl";
import { MOODS, moodFromScore, type Mood, type MoodKey } from "@/lib/moods";
import { cn } from "@/lib/utils";

const WEEK_DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

/** `null` = masih dimuat, `"error"` = gagal dimuat. */
type Loadable<T> = T[] | null | "error";

async function getList<T>(url: string): Promise<T[] | "error"> {
  try {
    const res = await fetch(url);
    const data = await res.json();
    return res.ok && Array.isArray(data.entries) ? data.entries : "error";
  } catch {
    return "error";
  }
}

/** Catatan satu bulan per tanggal, dari yang paling lama. */
function byDay<T extends { created_at: string }>(list: T[], year: number, month: number) {
  const days = new Map<number, T[]>();
  [...list]
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .forEach((r) => {
      const d = new Date(r.created_at);
      if (d.getFullYear() !== year || d.getMonth() !== month) return;
      days.set(d.getDate(), [...(days.get(d.getDate()) ?? []), r]);
    });
  return days;
}

/** Mood terakhir mengisi kotak; mood sebelumnya di hari yang sama jadi garis tipis di dasar, supaya wajahnya tidak terpotong. */
function fill(moods: Mood[]) {
  const latest = moods[moods.length - 1];
  const older = moods.slice(0, -1).slice(-3);
  const stops = older.map((m, i) => `${m.color} ${i * 4}px ${(i + 1) * 4}px`);
  return { background: `linear-gradient(to top, ${[...stops, `${latest.color} ${older.length * 4}px`, latest.color].join(", ")})` };
}

const arrow =
  "grid h-11 w-11 place-items-center rounded-full bg-white text-ink hover:bg-ink hover:text-white disabled:pointer-events-none disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export default function CalendarPage() {
  const [moods, setMoods] = useState<Loadable<MoodRecord>>(null);
  const [journals, setJournals] = useState<Loadable<JournalRecord>>(null);
  const [view, setView] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  // null = panel menampilkan seluruh bulan
  const [selected, setSelected] = useState<number | null>(() => new Date().getDate());
  const [onlyMood, setOnlyMood] = useState<MoodKey | null>(null);
  // Satu tanggal saja yang bisa dicapai dengan Tab; sisanya dengan tombol panah.
  const [tabDay, setTabDay] = useState(() => new Date().getDate());

  const grid = useRef<HTMLOListElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const load = useCallback(() => {
    getList<MoodRecord>("/api/diary").then(setMoods);
    getList<JournalRecord>("/api/diary/journal").then(setJournals);
  }, []);
  useEffect(load, [load]);

  const { year, month } = view;
  const now = new Date();
  const isThisMonth = year === now.getFullYear() && month === now.getMonth();
  const lastDay = new Date(year, month + 1, 0).getDate();
  const lastOpenDay = isThisMonth ? now.getDate() : lastDay;
  const monthName = new Date(year, month, 1).toLocaleDateString("id-ID", { month: "long", year: "numeric" });
  const dateName = (day: number) => new Date(year, month, day).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" });

  const loading = moods === null || journals === null;
  const failed = moods === "error" || journals === "error";
  const moodList = useMemo(() => (Array.isArray(moods) ? moods : []), [moods]);
  const journalList = useMemo(() => (Array.isArray(journals) ? journals : []), [journals]);
  const moodDays = useMemo(() => byDay(moodList, year, month), [moodList, year, month]);
  const journalDays = useMemo(() => byDay(journalList, year, month), [journalList, year, month]);

  const monthStart = new Date(year, month, 1);
  const hasOlder = [...moodList, ...journalList].some((r) => new Date(r.created_at) < monthStart);

  const counts = MOODS.map((m) => ({
    mood: m,
    count: [...moodDays.values()].flat().filter((r) => moodFromScore(r.mood_score).key === m.key).length,
  }));
  const total = counts.reduce((sum, c) => sum + c.count, 0);
  const most = Math.max(...counts.map((c) => c.count));
  const top = counts.filter((c) => c.count === most);
  const journalTotal = [...journalDays.values()].flat().length;
  const recordedDays = [...new Set([...moodDays.keys(), ...journalDays.keys()])].sort((a, b) => b - a);

  const hasMood = (day: number, key: MoodKey) => (moodDays.get(day) ?? []).some((r) => moodFromScore(r.mood_score).key === key);
  const listedDays = onlyMood ? recordedDays.filter((day) => hasMood(day, onlyMood)) : recordedDays;

  const summary = loading
    ? "Memuat catatanmu..."
    : failed
      ? "Sebagian catatan gagal dimuat."
      : !recordedDays.length
        ? "Belum ada catatan di bulan ini."
        : `${[total && `${total} catatan mood`, journalTotal && `${journalTotal} jurnal`].filter(Boolean).join(" dan ")}.` +
          (total > 0 && top.length === 1 ? ` Paling sering ${top[0].mood.label.toLowerCase()}.` : "");

  function goTo(y: number, m: number, day: number | null) {
    const d = new Date(y, m, 1);
    setView({ year: d.getFullYear(), month: d.getMonth() });
    setSelected(day);
    setTabDay(day ?? 1);
    setOnlyMood(null);
  }

  function choose(day: number) {
    setSelected(day);
    setTabDay(day);
    // Di layar sempit panel ada di bawah kalender, jadi pastikan isinya terlihat.
    if (window.matchMedia("(max-width: 1279px)").matches)
      requestAnimationFrame(() => panel.current?.scrollIntoView({ block: "nearest" }));
  }

  function onKeyDown(e: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = tabDay + step;
    if (next < 1 || next > lastOpenDay) return;
    setTabDay(next);
    grid.current?.querySelector<HTMLButtonElement>(`[data-day="${next}"]`)?.focus();
  }

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-5 text-ink xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <section aria-labelledby="bulan" className="rounded-xl bg-[#c5e3f3] p-3 sm:p-6 xl:sticky xl:top-8">
        <div className="flex items-center justify-between gap-3 px-1 sm:px-0">
          <h1 id="bulan" aria-live="polite" className="min-w-0 text-[1.625rem] font-extrabold leading-tight tracking-[-0.02em] sm:text-4xl">
            <span className="sr-only">Kalender mood, </span>
            {monthName}
          </h1>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" aria-label="Bulan sebelumnya" disabled={!hasOlder} onClick={() => goTo(year, month - 1, null)} className={arrow}>
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <button type="button" aria-label="Bulan berikutnya" disabled={isThisMonth} onClick={() => goTo(year, month + 1, null)} className={arrow}>
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>
        <p className="mt-1 px-1 text-base leading-relaxed sm:px-0">{summary}</p>
        {!isThisMonth && (
          <button
            type="button"
            onClick={() => goTo(now.getFullYear(), now.getMonth(), now.getDate())}
            className="min-h-11 rounded px-1 text-base font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink sm:px-0"
          >
            Kembali ke hari ini
          </button>
        )}

        <div className="mt-5 grid grid-cols-7 gap-1 text-center text-sm font-medium sm:gap-2" aria-hidden>
          {WEEK_DAYS.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <ol ref={grid} onKeyDown={onKeyDown} aria-busy={loading} className="mt-2 grid grid-cols-7 gap-1 sm:gap-2">
          {Array.from({ length: lastDay }, (_, i) => i + 1).map((day) => {
            const dayMoods = (moodDays.get(day) ?? []).map((r) => moodFromScore(r.mood_score));
            const latest = dayMoods[dayMoods.length - 1];
            const hasJournal = journalDays.has(day);
            const isToday = isThisMonth && day === now.getDate();
            const dimmed = onlyMood !== null && !hasMood(day, onlyMood);
            return (
              <li key={day} style={day === 1 ? { gridColumnStart: monthStart.getDay() + 1 } : undefined}>
                <button
                  type="button"
                  data-day={day}
                  disabled={day > lastOpenDay}
                  tabIndex={day === tabDay ? 0 : -1}
                  aria-pressed={selected === day}
                  aria-current={isToday ? "date" : undefined}
                  aria-label={`${dateName(day)}: ${dayMoods.length ? dayMoods.map((m) => m.label).join(", ") : "belum ada mood"}${hasJournal ? ", ada jurnal" : ""}`}
                  onClick={() => choose(day)}
                  style={latest ? fill(dayMoods) : undefined}
                  className={cn(
                    "relative flex h-16 w-full flex-col items-center justify-between rounded-lg px-1 pb-2.5 pt-0.5 text-black transition-opacity sm:h-20 sm:items-start sm:px-2 sm:pb-3 sm:pt-1.5",
                    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                    "aria-pressed:outline aria-pressed:outline-[3px] aria-pressed:outline-offset-1 aria-pressed:outline-ink",
                    !latest && (day > lastOpenDay ? "text-ink/50" : "bg-white/60 hover:bg-white"),
                    dimmed && "opacity-25"
                  )}
                >
                  <span className={cn("grid h-6 min-w-6 place-items-center rounded-full text-sm font-bold sm:text-base", isToday && "bg-ink px-1 text-white sm:text-sm")}>{day}</span>
                  {latest && <MoodFace score={latest.score} className="h-7 w-7 sm:h-9 sm:w-9 sm:self-end" />}
                  {hasJournal && <span className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-black min-[360px]:right-1 min-[360px]:top-1 sm:right-2 sm:top-2.5 sm:h-2 sm:w-2" />}
                </button>
              </li>
            );
          })}
        </ol>

        {/* Legenda sekaligus penyaring: pilih satu mood untuk melihat kapan saja muncul. */}
        <div role="group" aria-label="Sorot satu mood" className="mt-5 flex flex-wrap gap-1.5 empty:hidden">
          {total > 0 && counts.map(({ mood, count }) => (
            <button
              key={mood.key}
              type="button"
              disabled={!count}
              aria-pressed={onlyMood === mood.key}
              onClick={() => {
                setOnlyMood(onlyMood === mood.key ? null : mood.key);
                setSelected(null);
              }}
              className="flex min-h-11 items-center gap-2 rounded-full bg-white/60 px-3 text-sm font-medium hover:bg-white aria-pressed:bg-ink aria-pressed:text-white disabled:pointer-events-none disabled:bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: mood.color }} />
              {mood.label} <b>{count}</b>
            </button>
          ))}
          {journalTotal > 0 && (
            <span className="flex min-h-11 items-center gap-2 px-3 text-sm font-medium">
              <span className="h-2 w-2 rounded-full bg-black" /> Ada jurnal
            </span>
          )}
        </div>
      </section>

      <div ref={panel} className="scroll-mb-24 lg:scroll-mb-8">
        <Card className="p-4 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 aria-live="polite" className="text-xl font-bold leading-snug">
              {selected !== null ? dateName(selected) : onlyMood ? `Hari dengan mood ${MOODS.find((m) => m.key === onlyMood)!.label.toLowerCase()}` : "Catatan bulan ini"}
            </h2>
            {selected !== null && recordedDays.length > 0 && (
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="-mr-2 -mt-2 min-h-11 shrink-0 rounded-lg px-2 text-sm font-semibold text-primary hover:bg-primary-bg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              >
                Lihat sebulan
              </button>
            )}
          </div>

          <div className="mt-4">
            {failed && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-red-50 p-3">
                <p>{moods === "error" && journals === "error" ? "Mood dan jurnal" : moods === "error" ? "Mood" : "Jurnal"} gagal dimuat.</p>
                <Button
                  variant="outline"
                  className="min-h-11"
                  onClick={() => {
                    setMoods(null);
                    setJournals(null);
                    load();
                  }}
                >
                  Muat ulang
                </Button>
              </div>
            )}
            {loading ? (
              <p className="text-ink/70">Memuat catatan...</p>
            ) : selected === null ? (
              recordedDays.length ? (
                <ul className="-mx-2">
                  {listedDays.map((day) => {
                    const dayMoods = moodDays.get(day) ?? [];
                    return (
                      <li key={day}>
                        <button
                          type="button"
                          onClick={() => choose(day)}
                          className="flex min-h-14 w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-primary-bg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                        >
                          <span className="w-8 shrink-0 text-right text-lg font-bold tabular-nums">{day}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-semibold">{dayMoods.map((r) => moodFromScore(r.mood_score).label).join(", ") || "Jurnal"}</span>
                            {journalDays.has(day) && <span className="block truncate text-sm text-ink/70">{journalDays.get(day)![0].content}</span>}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                !failed && <p className="text-ink/70">Belum ada catatan di bulan ini.</p>
              )
            ) : (
              <DayRecords
                key={`${year}-${month}-${selected}`}
                moods={moodDays.get(selected) ?? []}
                journals={journalDays.get(selected) ?? []}
                onMoods={(update) => setMoods((list) => (Array.isArray(list) ? update(list) : list))}
                onJournals={(update) => setJournals((list) => (Array.isArray(list) ? update(list) : list))}
                empty={
                  failed ? null : isThisMonth && selected === now.getDate() ? (
                    <>
                      <p className="leading-relaxed">Hari ini belum ada catatan. Bagaimana perasaanmu?</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Link href="/dashboard" className={cn(buttonVariants(), "min-h-11")}>
                          Catat mood
                        </Link>
                        <Link href="/dashboard/diary" className={cn(buttonVariants({ variant: "soft" }), "min-h-11")}>
                          Tulis jurnal
                        </Link>
                      </div>
                    </>
                  ) : (
                    <p className="text-ink/70">Tidak ada catatan pada tanggal ini.</p>
                  )
                }
              />
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
