"use client";

import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { Bot, Send, User, Plus, Search, MessageSquare, Trash2, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";

type Message = { role: "user" | "model"; text: string };

type ChatHistory = {
  id: string;
  title: string;
  messages: Message[];
};

const INITIAL_MESSAGE: Message = {
  role: "model",
  text: "Hai, aku Kawan Psikara. Aku di sini untuk mendengarkan. Ada yang ingin kamu ceritakan hari ini?",
};

export default function AiChatPage() {
  const [history, setHistory] = useState<ChatHistory[]>([]);
  // null = percakapan baru yang belum tersimpan
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [searchQuery, setSearchQuery] = useState("");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  
  // Panel riwayat otomatis sembunyi: muncul saat kursor ke tepi kanan / tombol Riwayat diklik,
  // hilang lagi saat kursor keluar, pilih obrolan, atau tekan Esc.
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchFocused = useRef(false);

  const showPanel = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setIsSidebarOpen(true);
  };
  const hidePanelSoon = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      // Jangan menutup saat user sedang mengetik di kolom telusuri
      if (!searchFocused.current) setIsSidebarOpen(false);
    }, 300);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsSidebarOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    fetch("/api/ai/conversations")
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((d) =>
        setHistory(
          d.conversations.map((c: ChatHistory) => ({
            ...c,
            messages: [INITIAL_MESSAGE, ...c.messages],
          }))
        )
      )
      .catch(() => toast.error("Gagal memuat riwayat percakapan."));
  }, []);

  const handleSelectChat = (chat: ChatHistory) => {
    if (loading) return;
    setActiveChatId(chat.id);
    setMessages(chat.messages);
    setIsSidebarOpen(false);
  };

  const handleNewChat = () => {
    if (loading) return;
    setActiveChatId(null);
    setMessages([INITIAL_MESSAGE]);
    setIsSidebarOpen(false);
  };

  const handleDeleteChat = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (loading || !window.confirm("Hapus percakapan ini secara permanen?")) return;

    const res = await fetch(`/api/ai/conversations/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Gagal menghapus percakapan.");
      return;
    }
    setHistory((prev) => prev.filter((item) => item.id !== id));
    if (activeChatId === id) handleNewChat();
  };

  // 🚀 FITUR TELUSURI DI-UPGRADE DI SINI
  const filteredHistory = history.filter((item) => {
    const query = searchQuery.toLowerCase();
    
    // 1. Cek apakah kata pencarian ada di Judul Obrolan
    const matchTitle = item.title.toLowerCase().includes(query);
    
    // 2. Cek apakah kata pencarian ada di isi pesan (User atau AI)
    const matchMessages = item.messages.some((m) => 
      m.text.toLowerCase().includes(query)
    );
    
    // Tampilkan jika cocok di judul ATAU di isi pesannya
    return matchTitle || matchMessages;
  });

  async function sendMessage() {
    if (!input.trim() || loading) return;

    const userText = input.trim();
    const previous = messages;
    const next = [...previous, { role: "user" as const, text: userText }];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: activeChatId, message: userText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mendapat respons AI.");

      const updated = [...next, { role: "model" as const, text: data.reply }];
      setMessages(updated);
      setActiveChatId(data.conversationId);
      setHistory((prev) => {
        const old = prev.find((c) => c.id === data.conversationId);
        return [
          { id: data.conversationId, title: old?.title ?? userText.slice(0, 40), messages: updated },
          ...prev.filter((c) => c.id !== data.conversationId),
        ];
      });
    } catch (err: any) {
      // Kembalikan teks ke kotak input supaya bisa dikirim ulang.
      setMessages(previous);
      setInput(userText);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex h-[calc(100vh-5rem)] w-full overflow-hidden p-4 md:h-[calc(100vh-6rem)]">
      
      {/* ==================== PANEL KIRI (Area Chat Utama) ==================== */}
      <Card className="flex flex-1 flex-col overflow-hidden p-0 rounded-lg border-slate-200 shadow-sm bg-white transition-all duration-300">
        
        {/* Header Area Chat dengan Tombol Toggle Panel */}
        <div className="border-b border-slate-100 p-5 bg-white z-10 flex items-center justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-bold text-ink">
              <Bot className="h-6 w-6 text-primary" /> Kawan Psikara
            </h1>
            <p className="text-sm text-ink-muted mt-1">
              Ditenagai Google Cloud AI · Bukan pengganti profesional medis.
            </p>
          </div>

          {/* Tombol buka riwayat (akses utama di layar sentuh) */}
          <button
            onClick={() => (isSidebarOpen ? setIsSidebarOpen(false) : showPanel())}
            onMouseEnter={showPanel}
            className="flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-primary"
            title="Riwayat percakapan"
          >
            <History className="h-5 w-5" />
            <span className="hidden sm:inline">Riwayat</span>
          </button>
        </div>

        {/* Bubble Chat Area */}
        <div className="flex-1 space-y-4 overflow-y-auto p-6 bg-slate-50/50">
          <AnimatePresence initial={false}>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    m.role === "user" ? "bg-secondary" : "bg-primary"
                  } text-white shadow-sm`}
                >
                  {m.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>
                <div
                  className={`max-w-[75%] rounded-xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                    m.role === "user"
                      ? "bg-primary text-white"
                      : "bg-primary-bg text-ink"
                  }`}
                >
                  {m.text}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {loading && (
            <div className="flex items-center gap-2 text-sm text-ink-muted">
              <Bot className="h-4 w-4 animate-pulse text-primary" /> Kawan Psikara sedang mengetik...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input Chat Area */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex items-end gap-2 border-t border-slate-200 p-4 bg-white"
        >
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder="Ceritakan apa yang kamu rasakan..."
            className="min-h-[44px] flex-1 resize-none rounded-lg border-slate-300 text-sm focus-visible:ring-primary focus-visible:border-primary"
            rows={1}
          />
          <Button type="submit" size="icon" disabled={loading} className="bg-primary hover:opacity-90 rounded-lg">
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </Card>

      {/* Area pemicu di tepi kanan (desktop): kursor masuk -> riwayat muncul */}
      <div
        className="absolute right-0 top-0 z-20 hidden h-full w-3 md:block"
        onMouseEnter={showPanel}
        aria-hidden
      />

      {/* Latar gelap tipis, klik untuk menutup */}
      <div
        onClick={() => setIsSidebarOpen(false)}
        className={`absolute inset-0 z-30 bg-slate-900/15 transition-opacity duration-300 ${
          isSidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden
      />

      {/* ==================== PANEL RIWAYAT (otomatis sembunyi) ==================== */}
      <div
        onMouseEnter={showPanel}
        onMouseLeave={hidePanelSoon}
        className={`absolute bottom-4 right-4 top-4 z-40 w-[19rem] max-w-[calc(100%-2rem)] rounded-xl border border-slate-200 bg-primary-bg p-3 shadow-2xl transition-transform duration-300 ease-out ${
          isSidebarOpen ? "translate-x-0" : "translate-x-[calc(100%+2rem)]"
        }`}
      >
        <div className="flex h-full w-full flex-col gap-3">
          
          <Button
            onClick={handleNewChat}
            className="flex w-full items-center justify-start gap-2 bg-primary text-white hover:opacity-90 shadow-sm rounded-lg"
          >
            <Plus className="h-4 w-4" />
            Percakapan Baru
          </Button>

          {/* ================= INPUT TELUSURI PERCAKAPAN ================= */}
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Telusuri percakapan"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => (searchFocused.current = true)}
              onBlur={() => (searchFocused.current = false)}
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-ink outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary shadow-sm"
            />
          </div>

          <div className="flex flex-1 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-4 py-3">
              <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Obrolan Terbaru
              </span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {filteredHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-6 text-center">
                  <Search className="h-8 w-8 text-slate-200 mb-2" />
                  <p className="text-sm text-ink-muted">Tidak ada percakapan yang cocok.</p>
                </div>
              ) : (
                filteredHistory.map((item) => {
                  const isActive = item.id === activeChatId;
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelectChat(item)}
                      className={`group relative flex cursor-pointer items-center justify-between rounded-md px-3 py-2 transition-all ${
                        isActive
                          ? "bg-primary/10 text-primary font-medium"
                          : "text-ink hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 overflow-hidden">
                        <MessageSquare className={`h-4 w-4 shrink-0 ${isActive ? "text-primary" : "text-slate-400"}`} />
                        <span className="truncate text-sm">{item.title}</span>
                      </div>

                      <button
                        onClick={(e) => handleDeleteChat(e, item.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-opacity"
                        title="Hapus obrolan"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
      
    </div>
  );
}