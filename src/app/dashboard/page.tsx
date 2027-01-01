"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { MoodAquarium } from "@/components/dashboard/mood-aquarium";
import { MoodFace } from "@/components/landing/fishbowl";
import { tests, type TestId } from "@/lib/screening-data";
import { MOODS, moodFromScore, type Mood } from "@/lib/moods";
import { summarizeMoods, type MoodEntry } from "@/lib/mood-summary";
import { FiveWeeksCard, WeekCard } from "./mood-insights";

type Journal = { id: string; content: string; created_at: string };
type ScreeningResult = { id: string; test_id: TestId; total_score: number; severity: string; created_at: string };

/** `null` = masih dimuat, `"error"` = gagal dimuat. */
type Loadable<T> = T[] | null | "error";

async function getList<T>(url: string, field: string): Promise<T[] | "error"> {
  try {
    const res = await fetch(url);
    const data = await res.json();
    return res.ok && Array.isArray(data[field]) ? data[field] : "error";
  } catch {
    return "error";
  }
}

const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
const clock = (iso: string) => new Date(iso).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

export default function DashboardHome() {
  const [entries, setEntries] = useState<Loadable<MoodEntry>>(null);
  const [journals, setJournals] = useState<Loadable<Journal>>(null);
  const [results, setResults] = useState<Loadable<ScreeningResult>>(null);
  const [saving, setSaving] = useState(false);

  const loadMoods = useCallback(() => getList<MoodEntry>("/api/diary", "entries").then(setEntries), []);
  const loadJournals = useCallback(() => getList<Journal>("/api/diary/journal", "entries").then(setJournals), []);
  const loadResults = useCallback(() => getList<ScreeningResult>("/api/screening", "results").then(setResults), []);

  useEffect(() => {
    loadMoods();
    loadJournals();
    loadResults();
  }, [loadMoods, loadJournals, loadResults]);

  async function undoMood(id: string) {
    const res = await fetch(`/api/diary/${id}`, { method: "DELETE" }).catch(() => null);
    if (!res?.ok) {
      toast.error("Catatan belum terhapus. Coba hapus dari halaman Diary Mood.");
      return;
    }
    setEntries((old) => (Array.isArray(old) ? old.filter((e) => e.id !== id) : old));
    toast.success("Catatan mood dibatalkan.");
  }

  async function saveMood(mood: Mood) {
    setSaving(true);
    try {
      // Nilai stres dan tidur sama dengan yang dikirim halaman Diary Mood.
      const res = await fetch("/api/diary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood_score: mood.score, stress_score: 5, sleep_score: 5 }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Mood belum tersimpan. Coba lagi.");
        return;
      }
      const saved: MoodEntry = data.entry;
      // Kalau riwayat tadi gagal dimuat, ambil ulang supaya ringkasan tidak dihitung dari satu catatan.
      if (Array.isArray(entries)) setEntries((old) => [saved, ...(Array.isArray(old) ? old : [])]);
      else await loadMoods();
      toast.success(`${mood.label} tersimpan.`, { action: { label: "Batalkan", onClick: () => undoMood(saved.id) } });
    } catch {
      toast.error("Mood belum tersimpan. Periksa koneksi internetmu, lalu coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  const list = useMemo(() => (Array.isArray(entries) ? entries : []), [entries]);
  const summary = useMemo(() => summarizeMoods(list), [list]);
  const latestToday = summary.week[6].moods.length ? list[0] : undefined;

  return (
    <div className="mx-auto max-w-6xl space-y-5 text-ink">
      {/* HARI INI */}
      <section aria-labelledby="hari-ini" className="grid items-center gap-6 rounded-xl bg-[#c5e3f3] p-4 sm:p-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-10">
        <MoodAquarium
          entries={list}
          className="mx-auto block h-auto w-full max-w-[13rem] md:max-w-[20rem]"
        />
        <div className="min-w-0">
          <h1 id="hari-ini" className="text-balance text-2xl font-extrabold leading-tight tracking-[-0.02em] sm:text-4xl">
            {latestToday ? `Hari ini kamu merasa ${moodFromScore(latestToday.mood_score).label.toLowerCase()}` : "Bagaimana perasaanmu hari ini?"}
          </h1>
          <p className="mt-2 text-base leading-relaxed sm:text-lg">
            {latestToday
              ? `Dicatat pukul ${clock(latestToday.created_at)}. Pilih lagi kalau perasaanmu berubah.`
              : "Pilih satu. Catatanmu langsung tersimpan."}
          </p>
          <div role="group" aria-label="Catat mood" className="mt-5 grid grid-cols-5 sm:gap-3">
            {MOODS.map((m) => (
              <button
                key={m.key}
                type="button"
                disabled={saving || entries === null}
                onClick={() => saveMood(m)}
                className="group flex min-w-0 flex-col items-center gap-1.5 rounded-xl py-1 text-center text-xs font-medium leading-tight min-[360px]:text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-60"
              >
                <span
                  className="grid h-12 w-12 place-items-center rounded-full transition-transform duration-150 group-enabled:group-hover:-translate-y-1 group-enabled:group-active:scale-95 sm:h-14 sm:w-14"
                  style={{ backgroundColor: m.color }}
                >
                  <MoodFace score={m.score} className="h-9 w-9 sm:h-10 sm:w-10" />
                </span>
                {m.label}
              </button>
            ))}
          </div>
          <Link href="/dashboard/diary" className="mt-5 inline-block rounded py-1 text-base font-semibold underline underline-offset-4">
            Tulis jurnal
          </Link>
        </div>
      </section>

      {/* POLA MOOD */}
      {entries === "error" ? (
        <Card>
          <LoadError what="Catatan mood" retry={loadMoods} />
        </Card>
      ) : (
        <div className={`grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] ${entries === null ? "opacity-50" : ""}`} aria-busy={entries === null}>
          <WeekCard summary={summary} total={list.length} />
          <FiveWeeksCard days={summary.fiveWeeks} />
        </div>
      )}

      {/* JURNAL DAN TES */}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <ListCard title="Jurnal terbaru" href="/dashboard/diary" what="Jurnal" items={journals} retry={loadJournals} empty="Jurnal yang kamu tulis akan muncul di sini." action="Tulis jurnal">
          {(j) => (
            <li key={j.id} className="py-3.5">
              <p className="line-clamp-2 text-base leading-relaxed [overflow-wrap:anywhere]">{j.content}</p>
              <p className="mt-1 text-sm text-ink/70">
                {shortDate(j.created_at)}, {clock(j.created_at)}
              </p>
            </li>
          )}
        </ListCard>

        <ListCard title="Hasil tes" href="/dashboard/screening" what="Hasil tes" items={results} retry={loadResults} empty="Hasil tes PHQ-9 dan GAD-7 akan muncul di sini." action="Mulai tes">
          {(r) => {
            const t = tests[r.test_id];
            return (
              <li key={r.id} className="flex items-baseline justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <p className="text-base font-semibold">
                    {t.title}: {r.severity}
                  </p>
                  <p className="text-sm text-ink/70">{t.subtitle}, {shortDate(r.created_at)}</p>
                </div>
                <p className="shrink-0 text-base">
                  {r.total_score} dari {t.ranges[t.ranges.length - 1].max}
                </p>
              </li>
            );
          }}
        </ListCard>
      </div>

      <p className="pb-2 text-base leading-relaxed text-ink/80">
        Dalam keadaan darurat, telepon{" "}
        <a href="tel:119,8" className="whitespace-nowrap font-semibold text-[#b42335] underline underline-offset-4">
          119 ext. 8
        </a>
        . Hasil tes dan balasan AI bukan diagnosis.
      </p>
    </div>
  );
}

function LoadError({ what, retry }: { what: string; retry: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-base">{what} gagal dimuat.</p>
      <Button variant="outline" size="sm" className="text-base" onClick={retry}>
        Muat ulang
      </Button>
    </div>
  );
}

function ListCard<T>({ title, href, what, items, retry, empty, action, children }: {
  title: string;
  href: string;
  what: string;
  items: Loadable<T>;
  retry: () => void;
  empty: string;
  action: string;
  children: (item: T) => ReactNode;
}) {
  const hasItems = Array.isArray(items) && items.length > 0;
  return (
    <Card>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-bold">{title}</h2>
        {hasItems && (
          <Link href={href} className="rounded text-base font-semibold text-primary underline-offset-4 hover:underline">
            Lihat semua
          </Link>
        )}
      </div>
      {items === null ? (
        <p className="py-3 text-base text-ink/70">Memuat...</p>
      ) : items === "error" ? (
        <LoadError what={what} retry={retry} />
      ) : hasItems ? (
        <ul className="divide-y divide-slate-100">{items.slice(0, 3).map(children)}</ul>
      ) : (
        <div className="pt-1">
          <p className="text-base text-ink/80">{empty}</p>
          <Link href={href} className={`${buttonVariants({ variant: "soft" })} mt-4 text-base`}>
            {action}
          </Link>
        </div>
      )}
    </Card>
  );
}
