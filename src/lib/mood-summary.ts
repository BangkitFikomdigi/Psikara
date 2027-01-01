import { moodFromScore, type Mood } from "./moods";

export type MoodEntry = { id: string; mood_score: number; created_at: string };

export type Day = {
  date: Date;
  moods: Mood[]; // urut dari yang paling lama
  avg: number | null;
  isToday: boolean;
  isFuture: boolean;
};

const keyOf = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const shift = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/** Ringkasan mood untuk dashboard. `message` selalu satu kesimpulan, supaya tidak saling bertentangan. */
export function summarizeMoods(entries: MoodEntry[], now = new Date()) {
  const today = shift(now, 0);
  const scoresByDay = new Map<string, number[]>();
  [...entries]
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .forEach((e) => {
      const key = keyOf(new Date(e.created_at));
      scoresByDay.set(key, [...(scoresByDay.get(key) ?? []), e.mood_score]);
    });

  const day = (date: Date): Day => {
    const scores = scoresByDay.get(keyOf(date)) ?? [];
    return {
      date,
      moods: scores.map(moodFromScore),
      avg: mean(scores),
      isToday: keyOf(date) === keyOf(today),
      isFuture: date > today,
    };
  };
  const scoresIn = (from: number, to: number) => {
    const out: number[] = [];
    for (let i = from; i <= to; i++) out.push(...(scoresByDay.get(keyOf(shift(today, i))) ?? []));
    return out;
  };

  const week = Array.from({ length: 7 }, (_, i) => day(shift(today, i - 6)));
  // Lima baris kalender, Minggu sampai Sabtu. Baris terakhir adalah minggu ini.
  const firstCell = shift(today, -today.getDay() - 28);
  const fiveWeeks = Array.from({ length: 35 }, (_, i) => day(shift(firstCell, i)));

  let streak = 0;
  for (let i = scoresByDay.has(keyOf(today)) ? 0 : -1; scoresByDay.has(keyOf(shift(today, i))); i--) streak++;

  const recent = scoresIn(-6, 0);
  const weekAvg = mean(recent);
  const prevAvg = mean(scoresIn(-13, -7));
  const lowShare = recent.length ? recent.filter((s) => s <= 4).length / recent.length : 0;
  const needsCare = recent.length >= 3 && lowShare >= 0.4;

  let message: string;
  if (needsCare) message = "Beberapa hari terakhir terasa berat. Kamu tidak harus melewatinya sendirian.";
  else if (weekAvg === null) message = "Belum ada catatan dalam 7 hari terakhir.";
  else if (prevAvg === null) message = "Catat beberapa hari lagi untuk membandingkan minggu ini dengan minggu lalu.";
  else if (weekAvg - prevAvg >= 0.7) message = "Moodmu lebih baik daripada 7 hari sebelumnya.";
  else if (weekAvg - prevAvg <= -0.7) message = "Moodmu lebih rendah daripada 7 hari sebelumnya.";
  else message = "Moodmu mirip dengan 7 hari sebelumnya.";

  return { week, fiveWeeks, streak, weekAvg, needsCare, message };
}
