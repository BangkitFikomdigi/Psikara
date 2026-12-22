// Satu-satunya definisi mood di aplikasi. Dipakai Dashboard, Diary, dan Kalender
// supaya label, emoji, dan warna selalu sama.
// `score` adalah nilai yang disimpan saat pengguna memilih mood;
// `min`/`max` menentukan kategori untuk skor 0–10 apa pun.
export const MOODS = [
  { key: "sangat_bahagia", label: "Sangat Bahagia", emoji: "😄", score: 9, min: 9, max: 10, ring: "border-yellow-200", text: "text-yellow-600", color: "#eab308" },
  { key: "bahagia", label: "Bahagia", emoji: "🙂", score: 7, min: 7, max: 8, ring: "border-green-200", text: "text-green-600", color: "#22c55e" },
  { key: "netral", label: "Netral", emoji: "😐", score: 5, min: 5, max: 6, ring: "border-gray-200", text: "text-gray-500", color: "#9ca3af" },
  { key: "sedih", label: "Sedih", emoji: "🙁", score: 3, min: 3, max: 4, ring: "border-blue-200", text: "text-blue-600", color: "#3b82f6" },
  { key: "sangat_sedih", label: "Sangat Sedih", emoji: "😢", score: 1, min: 0, max: 2, ring: "border-purple-200", text: "text-purple-600", color: "#8b5cf6" },
] as const;

export type Mood = (typeof MOODS)[number];
export type MoodKey = Mood["key"];

const NETRAL = MOODS[2];

export function moodFromScore(score: number | null | undefined): Mood {
  const s = Math.round(score ?? 5);
  return MOODS.find((m) => s >= m.min && s <= m.max) ?? NETRAL;
}
