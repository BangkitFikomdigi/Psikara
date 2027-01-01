import { Fishbowl, MAX_LAYERS } from "@/components/landing/fishbowl";
import { moodFromScore } from "@/lib/moods";

/** Akuarium pengguna. `entries` urut dari yang terbaru, sama seperti balasan /api/diary. */
export function MoodAquarium({ entries, className }: { entries: { id: string; mood_score: number }[]; className?: string }) {
  const layers = entries
    .slice(0, MAX_LAYERS)
    .reverse()
    .map((e) => ({ id: e.id, mood: moodFromScore(e.mood_score) }));
  return (
    <Fishbowl
      layers={layers}
      label={layers.length ? `Akuarium berisi ${layers.length} catatan mood terakhir` : "Akuarium masih kosong"}
      className={className}
    />
  );
}
