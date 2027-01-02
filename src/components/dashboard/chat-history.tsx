"use client";

import { useState, type RefObject } from "react";
import { Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type Message = { role: "user" | "model"; text: string };
export type Chat = { id: string; title: string; messages: Message[] };

const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";

/** Laci riwayat percakapan. Pesan gagal ditulis di dalam laci karena toast tertutup oleh <dialog>. */
export function ChatHistory({
  ref,
  chats,
  activeId,
  busy,
  failed,
  onRetry,
  onSelect,
  onDelete,
}: {
  ref: RefObject<HTMLDialogElement | null>;
  /** null = masih dimuat */
  chats: Chat[] | null;
  activeId: string | null;
  busy: boolean;
  failed: boolean;
  onRetry: () => void;
  onSelect: (chat: Chat) => void;
  onDelete: (id: string) => Promise<boolean>;
}) {
  const [query, setQuery] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const q = query.trim().toLowerCase();
  const found = (chats ?? []).filter(
    (c) => c.title.toLowerCase().includes(q) || c.messages.some((m) => m.text.toLowerCase().includes(q))
  );

  async function remove(id: string) {
    setDeleting(true);
    setError("");
    const ok = await onDelete(id);
    setDeleting(false);
    if (ok) setConfirmId(null);
    else setError("Percakapan gagal dihapus. Coba lagi.");
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="judul-riwayat"
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      onClose={() => {
        setConfirmId(null);
        setError("");
      }}
      className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-[22rem] max-w-[calc(100%-2rem)] bg-white p-0 text-ink backdrop:bg-slate-900/40"
    >
      <div className="flex h-full flex-col p-4">
        <div className="flex items-center justify-between">
          <h2 id="judul-riwayat" className="text-lg font-bold">
            Riwayat
          </h2>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="Tutup riwayat"
            className={cn("grid h-11 w-11 place-items-center rounded-lg hover:bg-primary-bg", focusRing)}
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <div className="relative mt-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
          <input
            type="search"
            aria-label="Cari percakapan"
            placeholder="Cari judul atau isi pesan"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-base placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {error && (
          <p role="alert" className="mt-3 text-sm font-medium text-red-700">
            {error}
          </p>
        )}

        <div className="-mx-2 mt-3 flex-1 overflow-y-auto px-2 pb-2">
          {failed ? (
            <div className="space-y-3 py-4">
              <p>Riwayat gagal dimuat.</p>
              <Button variant="outline" onClick={onRetry}>
                Muat ulang
              </Button>
            </div>
          ) : chats === null ? (
            <p className="py-4 text-ink-muted">Memuat riwayat...</p>
          ) : found.length === 0 ? (
            <p className="py-4 text-ink-muted">
              {q ? "Tidak ada percakapan yang cocok." : "Percakapanmu akan muncul di sini."}
            </p>
          ) : (
            <ul className="space-y-1">
              {found.map((chat) =>
                confirmId === chat.id ? (
                  <li key={chat.id} className="rounded-lg bg-red-50 p-3">
                    <p className="text-sm">Hapus &ldquo;{chat.title}&rdquo; secara permanen?</p>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={() => remove(chat.id)}
                        className={cn("h-11 rounded-full bg-red-700 px-5 text-sm font-semibold text-white disabled:opacity-50", focusRing)}
                      >
                        {deleting ? "Menghapus..." : "Hapus"}
                      </button>
                      <button
                        type="button"
                        autoFocus
                        disabled={deleting}
                        onClick={() => setConfirmId(null)}
                        className={cn("h-11 rounded-full px-5 text-sm font-semibold hover:bg-white", focusRing)}
                      >
                        Batal
                      </button>
                    </div>
                  </li>
                ) : (
                  <li key={chat.id} className={cn("flex items-center rounded-lg", chat.id === activeId ? "bg-primary-lighter" : "hover:bg-primary-bg")}>
                    <button
                      type="button"
                      disabled={busy}
                      aria-current={chat.id === activeId || undefined}
                      onClick={() => onSelect(chat)}
                      className={cn("min-h-11 min-w-0 flex-1 truncate rounded-lg px-3 text-left disabled:opacity-50", focusRing)}
                    >
                      {chat.title}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setError("");
                        setConfirmId(chat.id);
                      }}
                      aria-label={`Hapus percakapan ${chat.title}`}
                      className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-lg text-ink-muted hover:text-red-700 disabled:opacity-50", focusRing)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </button>
                  </li>
                )
              )}
            </ul>
          )}
        </div>
      </div>
    </dialog>
  );
}
