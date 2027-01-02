"use client";

import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MoodFace } from "@/components/landing/fishbowl";
import { MOODS, moodFromScore } from "@/lib/moods";
import { cn } from "@/lib/utils";

export type MoodRecord = { id: string; mood_score: number; mood_emoji: string | null; created_at: string };
export type JournalRecord = { id: string; content: string; created_at: string };

const clock = (iso: string) => new Date(iso).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
const ring = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";

async function request(url: string, method: "PUT" | "DELETE", body?: object) {
  try {
    const res = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return data;
    toast.error(data.error ?? "Perubahan belum tersimpan. Coba lagi.");
  } catch {
    toast.error("Perubahan belum tersimpan. Periksa koneksi internetmu.");
  }
  return null;
}

/** Tombol Ubah dan Hapus, dengan konfirmasi hapus di tempat yang sama. */
function Actions({ name, onEdit, onDelete }: { name: string; onEdit: () => void; onDelete: () => Promise<void> }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const link = cn("min-h-11 rounded-lg px-3 text-sm font-semibold disabled:opacity-50", ring);

  if (!asking)
    return (
      <div className="-ml-3 flex">
        <button type="button" onClick={onEdit} aria-label={`Ubah ${name}`} className={cn(link, "text-primary hover:bg-primary-bg")}>
          Ubah
        </button>
        <button type="button" onClick={() => setAsking(true)} aria-label={`Hapus ${name}`} className={cn(link, "text-ink/70 hover:bg-red-50 hover:text-red-700")}>
          Hapus
        </button>
      </div>
    );
  return (
    <div role="group" aria-label={`Hapus ${name}?`} className="mt-2 flex flex-wrap items-center gap-x-2 rounded-lg bg-red-50 py-1 pl-3 pr-1">
      <span className="mr-auto text-sm">Hapus permanen?</span>
      <button type="button" autoFocus disabled={busy} onClick={() => setAsking(false)} className={link}>
        Batal
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await onDelete();
          setBusy(false);
        }}
        className={cn(link, "text-red-700 hover:bg-white")}
      >
        {busy ? "Menghapus..." : "Ya, hapus"}
      </button>
    </div>
  );
}

function MoodRow({ record, onChange, onRemove }: { record: MoodRecord; onChange: (r: MoodRecord) => void; onRemove: () => void }) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const mood = moodFromScore(record.mood_score);

  async function pick(score: number) {
    setSaving(true);
    // Emoji ikut dikirim karena server mengosongkannya kalau tidak ada di permintaan.
    const data = await request(`/api/diary/${record.id}`, "PUT", { mood_score: score, mood_emoji: record.mood_emoji });
    setSaving(false);
    if (!data) return;
    onChange(data.entry);
    setEditing(false);
    toast.success("Mood diperbarui.");
  }

  return (
    <li className="flex gap-3">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-black" style={{ backgroundColor: mood.color }}>
        <MoodFace score={mood.score} className="h-8 w-8" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-lg font-bold leading-tight">
          {mood.label} {record.mood_emoji && <span className="font-normal">{record.mood_emoji}</span>}
        </p>
        <p className="text-sm text-ink/70">Pukul {clock(record.created_at)}</p>
        {editing ? (
          <div role="group" aria-label="Pilih mood yang benar" className="mt-3">
            <div className="grid grid-cols-5 gap-1">
              {MOODS.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  disabled={saving}
                  aria-pressed={m.key === mood.key}
                  onClick={() => (m.key === mood.key ? setEditing(false) : pick(m.score))}
                  className={cn("flex flex-col items-center gap-1 rounded-lg py-1.5 text-center text-xs leading-tight hover:bg-primary-bg aria-pressed:bg-primary-lighter aria-pressed:font-bold disabled:opacity-50", ring)}
                >
                  <span className="grid h-10 w-10 place-items-center rounded-full text-black" style={{ backgroundColor: m.color }}>
                    <MoodFace score={m.score} className="h-7 w-7" />
                  </span>
                  {m.label}
                </button>
              ))}
            </div>
            <button type="button" disabled={saving} onClick={() => setEditing(false)} className={cn("mt-1 min-h-11 rounded-lg px-3 text-sm font-semibold", ring)}>
              Batal
            </button>
          </div>
        ) : (
          <Actions
            name={`mood ${mood.label} pukul ${clock(record.created_at)}`}
            onEdit={() => setEditing(true)}
            onDelete={async () => {
              if (!(await request(`/api/diary/${record.id}`, "DELETE"))) return;
              toast.success("Catatan mood dihapus.");
              onRemove();
            }}
          />
        )}
      </div>
    </li>
  );
}

function JournalRow({ record, onChange, onRemove }: { record: JournalRecord; onChange: (r: JournalRecord) => void; onRemove: () => void }) {
  // null = sedang dibaca, string = sedang diubah
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const data = await request(`/api/diary/journal/${record.id}`, "PUT", { content: draft });
    setSaving(false);
    if (!data) return;
    onChange(data.entry);
    setDraft(null);
    toast.success("Jurnal diperbarui.");
  }

  return (
    <li>
      <p className="text-sm text-ink/70">Pukul {clock(record.created_at)}</p>
      {draft === null ? (
        <>
          <p className="mt-1 whitespace-pre-wrap text-base leading-relaxed [overflow-wrap:anywhere]">{record.content}</p>
          <Actions
            name={`jurnal pukul ${clock(record.created_at)}`}
            onEdit={() => setDraft(record.content)}
            onDelete={async () => {
              if (!(await request(`/api/diary/journal/${record.id}`, "DELETE"))) return;
              toast.success("Jurnal dihapus.");
              onRemove();
            }}
          />
        </>
      ) : (
        <div className="mt-2">
          <Textarea autoFocus aria-label="Isi jurnal" value={draft} onChange={(e) => setDraft(e.target.value)} className="min-h-40 text-base leading-relaxed" />
          <div className="mt-2 flex gap-2">
            <Button onClick={save} disabled={saving || !draft.trim()} className="min-h-11">
              {saving ? "Menyimpan..." : "Simpan"}
            </Button>
            <Button variant="ghost" onClick={() => setDraft(null)} disabled={saving} className="min-h-11">
              Batal
            </Button>
          </div>
        </div>
      )}
    </li>
  );
}

/** Semua catatan pada satu tanggal. */
export function DayRecords({
  moods,
  journals,
  onMoods,
  onJournals,
  empty,
}: {
  moods: MoodRecord[];
  journals: JournalRecord[];
  onMoods: (update: (list: MoodRecord[]) => MoodRecord[]) => void;
  onJournals: (update: (list: JournalRecord[]) => JournalRecord[]) => void;
  empty: ReactNode;
}) {
  if (!moods.length && !journals.length) return <>{empty}</>;
  return (
    <div className="space-y-6">
      {moods.length > 0 && (
        <ul aria-label="Mood" className="space-y-3">
          {moods.map((r) => (
            <MoodRow
              key={r.id}
              record={r}
              onChange={(next) => onMoods((list) => list.map((x) => (x.id === r.id ? next : x)))}
              onRemove={() => onMoods((list) => list.filter((x) => x.id !== r.id))}
            />
          ))}
        </ul>
      )}
      {journals.length > 0 && (
        <section>
          <h3 className="text-base font-bold">Jurnal</h3>
          <ul className="mt-2 space-y-4">
            {journals.map((r) => (
              <JournalRow
                key={r.id}
                record={r}
                onChange={(next) => onJournals((list) => list.map((x) => (x.id === r.id ? next : x)))}
                onRemove={() => onJournals((list) => list.filter((x) => x.id !== r.id))}
              />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
