import Link from "next/link";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { MoodFace } from "@/components/landing/fishbowl";
import { MOODS, moodFromScore } from "@/lib/moods";
import type { Day, summarizeMoods } from "@/lib/mood-summary";
import { cn } from "@/lib/utils";

type Summary = ReturnType<typeof summarizeMoods>;

const shortDay = (d: Date) => d.toLocaleDateString("id-ID", { weekday: "short" });
const longDate = (d: Date) => d.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" });

/** Kesimpulan, angka, dan grafik untuk 7 hari terakhir. */
export function WeekCard({ summary, total }: { summary: Summary; total: number }) {
  const { week, weekAvg, streak, needsCare, message } = summary;
  return (
    <Card className="flex flex-col">
      <h2 className="text-lg font-bold text-ink">7 hari terakhir</h2>
      <p className="mt-1 max-w-[48ch] text-base leading-relaxed text-ink/80">{message}</p>

      {needsCare && (
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link href="/dashboard/ai" className={buttonVariants()}>
            Cerita ke Kawan Psikara
          </Link>
          <a href="tel:119,8" className="rounded py-2 text-base font-semibold text-[#b42335] underline underline-offset-4">
            Telepon 119 ext. 8
          </a>
        </div>
      )}

      <ol className="mt-6 grid flex-1 grid-cols-7 gap-1.5 sm:gap-3">
        {week.map((d) => {
          const mood = d.avg === null ? null : moodFromScore(d.avg);
          return (
            <li key={d.date.toISOString()} className="flex flex-col">
              <span className="flex h-36 shrink-0 grow items-end">
                {mood && d.avg !== null ? (
                  <span
                    className="flex w-full justify-center rounded-t-2xl pt-1 text-ink"
                    style={{ height: `${25 + d.avg * 7.5}%`, backgroundColor: mood.color }}
                  >
                    <MoodFace score={mood.score} className="h-7 w-7 sm:h-9 sm:w-9" />
                  </span>
                ) : (
                  <span className="h-1.5 w-full rounded-full bg-slate-200" />
                )}
              </span>
              <span className={cn("mt-2 text-center text-sm", d.isToday ? "font-bold text-ink" : "text-ink/70")} aria-hidden>
                {shortDay(d.date)}
              </span>
              <span className="sr-only">
                {longDate(d.date)}: {mood && d.avg !== null ? `${mood.label}, rata-rata ${d.avg.toFixed(1)} dari 10` : "belum ada catatan"}
              </span>
            </li>
          );
        })}
      </ol>

      <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
        <Figure
          label="Rata-rata 7 hari"
          value={weekAvg === null ? "Belum ada" : `${weekAvg.toLocaleString("id-ID", { maximumFractionDigits: 1 })} dari 10`}
          note={weekAvg === null ? undefined : moodFromScore(weekAvg).label}
        />
        <Figure label="Berturut-turut" value={`${streak} hari`} />
        <Figure label="Semua catatan" value={total >= 500 ? "500+" : String(total)} />
      </dl>
    </Card>
  );
}

function Figure({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div>
      <dt className="text-sm text-ink/70">{label}</dt>
      <dd className="text-xl font-bold text-ink">
        {value}
        {note && <span className="ml-2 text-base font-medium text-ink/70">{note}</span>}
      </dd>
    </div>
  );
}

function stack(day: Day) {
  const step = 100 / day.moods.length;
  const stops = day.moods.map((m, i) => `${m.color} ${i * step}% ${(i + 1) * step}%`).join(", ");
  return { backgroundImage: `linear-gradient(to top, ${stops})` };
}

/** Lima minggu terakhir, jadi tetap terisi walaupun bulan baru dimulai. */
export function FiveWeeksCard({ days }: { days: Day[] }) {
  return (
    <Card className="flex flex-col">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-bold text-ink">5 minggu terakhir</h2>
        <Link href="/dashboard/calendar" className="rounded text-base font-semibold text-primary underline-offset-4 hover:underline">
          Buka kalender
        </Link>
      </div>
      <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-sm text-ink/70" aria-hidden>
        {days.slice(0, 7).map((d) => (
          <span key={d.date.getDay()}>{shortDay(d.date)}</span>
        ))}
      </div>
      <ol className="mt-2 grid flex-1 auto-rows-fr grid-cols-7 gap-1.5">
        {days.map((d, i) => {
          const has = d.moods.length > 0;
          const newMonth = i === 0 || d.date.getDate() === 1;
          return (
            <li
              key={d.date.toISOString()}
              title={has ? `${longDate(d.date)}: ${d.moods.map((m) => m.label).join(", ")}` : undefined}
              className={cn(
                "flex min-h-[2.75rem] flex-col items-center justify-center rounded-lg text-sm leading-tight",
                has ? "font-bold text-ink" : d.isFuture ? "text-ink/40" : "bg-slate-100 text-ink/70",
                d.isToday && "outline outline-2 outline-offset-2 outline-primary"
              )}
              style={has ? stack(d) : undefined}
            >
              <span aria-hidden>{d.date.getDate()}</span>
              {newMonth && <span aria-hidden className="text-xs">{d.date.toLocaleDateString("id-ID", { month: "short" })}</span>}
              <span className="sr-only">
                {longDate(d.date)}
                {has ? `: ${d.moods.map((m) => m.label).join(", ")}` : d.isFuture ? "" : ": belum ada catatan"}
              </span>
            </li>
          );
        })}
      </ol>
      <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-ink/80">
        {[...MOODS].reverse().map((m) => (
          <li key={m.key} className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: m.color }} />
            {m.label}
          </li>
        ))}
      </ul>
    </Card>
  );
}
