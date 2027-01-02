"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { History, Plus, Send } from "lucide-react";
import { ChatHistory, type Chat, type Message } from "@/components/dashboard/chat-history";
import { MoodAquarium } from "@/components/dashboard/mood-aquarium";
import { MoodFace } from "@/components/landing/fishbowl";
import { Button } from "@/components/ui/button";

const STARTERS = [
  { label: "Aku lagi cemas", text: "Aku lagi cemas." },
  { label: "Susah tidur", text: "Akhir-akhir ini aku susah tidur." },
  { label: "Capek sama tugas", text: "Aku capek sama tugas." },
  { label: "Cuma mau cerita", text: "Aku cuma mau cerita." },
];

// Sama dengan batas di /api/ai/chat
const MAX_LENGTH = 4000;

const headerButton =
  "flex h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold text-ink hover:bg-primary-bg disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";

function KawanFace() {
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#c5e3f3] text-ink">
      <MoodFace score={7} className="h-7 w-7" />
    </span>
  );
}

export default function AiChatPage() {
  const [history, setHistory] = useState<Chat[] | null>(null);
  const [historyFailed, setHistoryFailed] = useState(false);
  // null = percakapan baru yang belum tersimpan
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [moods, setMoods] = useState<{ id: string; mood_score: number }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // Dibacakan pembaca layar saat balasan datang
  const [announcement, setAnnouncement] = useState("");

  const drawer = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  const loadHistory = useCallback(async () => {
    setHistoryFailed(false);
    try {
      const res = await fetch("/api/ai/conversations");
      if (!res.ok) throw new Error();
      const { conversations } = (await res.json()) as { conversations: Chat[] };
      // Percakapan yang dimulai selagi riwayat dimuat jangan sampai tertimpa.
      setHistory((prev) => {
        const fresh = prev ?? [];
        return [...fresh, ...conversations.filter((c) => !fresh.some((f) => f.id === c.id))];
      });
    } catch {
      setHistoryFailed(true);
    }
  }, []);

  useEffect(() => {
    loadHistory();
    // Hanya untuk warna akuarium; kalau gagal, akuarium tampil kosong.
    fetch("/api/diary")
      .then((r) => (r.ok ? r.json() : { entries: [] }))
      .then((d) => setMoods(d.entries ?? []))
      .catch(() => {});
  }, [loadHistory]);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: messages.length ? el.scrollHeight : 0, behavior: still ? "auto" : "smooth" });
  }, [messages, loading]);

  // Kolom tulis mengikuti panjang tulisan; batas tingginya ada di kelas max-h.
  useEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [input]);

  function openChat(chat: Chat | null) {
    if (loading) return;
    setActiveId(chat?.id ?? null);
    setMessages(chat?.messages ?? []);
    setError("");
    setAnnouncement("");
    drawer.current?.close();
  }

  async function deleteChat(id: string) {
    try {
      const res = await fetch(`/api/ai/conversations/${id}`, { method: "DELETE" });
      if (!res.ok) return false;
    } catch {
      return false;
    }
    setHistory((prev) => (prev ?? []).filter((c) => c.id !== id));
    if (id === activeId) {
      setActiveId(null);
      setMessages([]);
    }
    return true;
  }

  async function send(raw: string) {
    const text = raw.trim();
    if (!text || loading) return;

    const previous = messages;
    const next: Message[] = [...previous, { role: "user", text }];
    setMessages(next);
    setError("");
    setAnnouncement("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: activeId, message: text }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.reply) {
        setError(data.error || "Kawan Psikara belum bisa membalas.");
        restore();
        return;
      }

      const updated: Message[] = [...next, { role: "model", text: data.reply }];
      setMessages(updated);
      setAnnouncement(data.reply);
      setActiveId(data.conversationId);
      setHistory((prev) => {
        const old = prev?.find((c) => c.id === data.conversationId);
        return [
          { id: data.conversationId, title: old?.title ?? text.slice(0, 40), messages: updated },
          ...(prev ?? []).filter((c) => c.id !== data.conversationId),
        ];
      });
    } catch {
      setError("Koneksi terputus. Periksa internetmu.");
      restore();
    } finally {
      setLoading(false);
    }

    // Kembalikan tulisan ke kolom, tanpa menimpa yang sedang diketik.
    function restore() {
      setMessages(previous);
      setInput((now) => (now.trim() ? `${text}\n${now}` : text));
    }
  }

  function submit() {
    if (!input.trim() || loading) return;
    const text = input;
    setInput("");
    send(text);
  }

  const empty = messages.length === 0;

  return (
    <div className="mx-auto flex h-[calc(100dvh-6rem)] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-soft lg:h-[calc(100dvh-4rem)]">
      <header className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-2 sm:px-6">
        <h1 className="text-lg font-bold text-ink">Kawan Psikara</h1>
        <div className="flex gap-1">
          <button type="button" onClick={() => openChat(null)} disabled={loading || empty} aria-label="Percakapan baru" className={headerButton}>
            <Plus className="h-5 w-5" aria-hidden />
            <span className="hidden sm:inline">Percakapan baru</span>
          </button>
          <button type="button" onClick={() => drawer.current?.showModal()} aria-haspopup="dialog" aria-label="Riwayat" className={headerButton}>
            <History className="h-5 w-5" aria-hidden />
            <span className="hidden sm:inline">Riwayat</span>
          </button>
        </div>
      </header>

      <div ref={list} className="flex-1 overflow-y-auto">
        {empty ? (
          <div className="flex min-h-full flex-col items-center justify-center bg-[#c5e3f3] px-4 py-6 text-center">
            <MoodAquarium entries={moods} className="h-auto w-[clamp(7rem,26dvh,15rem)] [@media(max-height:600px)]:hidden" />
            <h2 className="mt-5 text-balance [@media(max-height:600px)]:mt-0 text-2xl font-extrabold tracking-tight text-ink sm:text-4xl">Apa yang lagi kamu rasakan?</h2>
            <p className="mt-2 max-w-md text-pretty text-ink/80">Aku di sini untuk mendengarkan. Pilih satu untuk mulai, atau tulis sendiri di bawah.</p>
            <ul className="mt-5 flex max-w-3xl flex-wrap justify-center gap-2">
              {STARTERS.map((s) => (
                <li key={s.label}>
                  <button
                    type="button"
                    onClick={() => {
                      send(s.text);
                      // Tombol ini hilang setelah diklik. Di layar sentuh jangan fokus, supaya keyboard tidak muncul.
                      if (window.matchMedia("(pointer: fine)").matches) field.current?.focus();
                    }}
                    className="h-11 rounded-full bg-white px-5 text-base font-semibold text-ink transition-colors hover:bg-ink hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="px-4 py-6 sm:px-6">
            <div className="mx-auto max-w-3xl space-y-5">
              {messages.map((m, i) =>
                m.role === "user" ? (
                  <p key={i} className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-xl bg-primary px-4 py-3 leading-relaxed text-white [overflow-wrap:anywhere]">
                    <span className="sr-only">Kamu: </span>
                    {m.text}
                  </p>
                ) : (
                  <div key={i} className="flex items-start gap-2 sm:gap-3">
                    <KawanFace />
                    <p className="min-w-0 whitespace-pre-wrap rounded-xl bg-primary-bg px-4 py-3 leading-relaxed text-ink [overflow-wrap:anywhere]">
                      <span className="sr-only">Kawan Psikara: </span>
                      {m.text.trim()}
                    </p>
                  </div>
                )
              )}
              {loading && (
                <div className="flex items-center gap-2 text-ink-muted sm:gap-3">
                  <KawanFace />
                  Sedang mengetik...
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <p role="status" className="sr-only">
        {loading ? "Kawan Psikara sedang mengetik" : announcement}
      </p>

      <div className="border-t border-slate-200 px-4 py-3 sm:px-6">
        <div className="mx-auto max-w-3xl">
          {error && (
            <p role="alert" className="mb-2 text-sm font-medium text-red-700">
              {error} Tulisanmu masih ada di kolom, kirim lagi kalau sudah siap.
            </p>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
            className="flex items-end gap-2"
          >
            <textarea
              ref={field}
              rows={1}
              value={input}
              maxLength={MAX_LENGTH}
              aria-label="Tulis pesan"
              placeholder="Tulis ceritamu di sini"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                // Di layar sentuh, Enter membuat baris baru supaya cerita panjang tidak terkirim di tengah jalan.
                if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
                if (window.matchMedia("(pointer: coarse)").matches) return;
                e.preventDefault();
                submit();
              }}
              className="max-h-[30dvh] min-h-12 flex-1 resize-none rounded-xl border border-slate-300 bg-white px-4 py-[0.6875rem] text-base leading-6 text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <Button type="submit" size="icon" disabled={loading || !input.trim()} aria-label="Kirim pesan" className="h-12 w-12 shrink-0 hover:translate-y-0">
              <Send className="h-5 w-5" aria-hidden />
            </Button>
          </form>
          <p className="mt-2 text-center text-[0.8125rem] leading-snug text-ink-muted">
            AI bisa keliru dan bukan pengganti profesional. Darurat?{" "}
            <a href="tel:119,8" className="whitespace-nowrap font-semibold text-red-700 underline underline-offset-2">
              Telepon 119 ext. 8
            </a>
          </p>
        </div>
      </div>

      <ChatHistory
        ref={drawer}
        chats={history}
        activeId={activeId}
        busy={loading}
        failed={historyFailed}
        onRetry={loadHistory}
        onSelect={openChat}
        onDelete={deleteChat}
      />
    </div>
  );
}
