"use client";

import Link from "next/link";
import Image from "next/image";
import { APP_NAME } from "@/lib/brand";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import {
  LayoutDashboard,
  Bot,
  BookHeart,
  Library,
  ClipboardCheck,
  Settings,
  LogOut,
  Shield,
  CalendarDays,
  Menu,
} from "lucide-react";

const menu = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/ai", label: "AI", icon: Bot },
  { href: "/dashboard/diary", label: "Diary Mood", icon: BookHeart },
  { href: "/dashboard/calendar", label: "Kalender", icon: CalendarDays },
  { href: "/dashboard/library", label: "Perpustakaan Psikologi", icon: Library },
  { href: "/dashboard/screening", label: "Tes Screening", icon: ClipboardCheck },
];

/**
 * Sidebar otomatis sembunyi:
 * - Desktop: geser kursor ke tepi kiri layar -> menu muncul; kursor keluar -> menu hilang lagi.
 * - HP / layar sentuh: tap tombol menu di pojok kiri atas; menu menutup sendiri setelah pilih menu
 *   atau tap di luar menu.
 */
export function Sidebar({ userEmail, userName }: { userEmail: string; userName: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    checkAdminStatus();
  }, []);

  // Tutup otomatis setiap pindah halaman
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Tutup dengan tombol Esc
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function show() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  }
  // Jeda singkat supaya menu tidak langsung hilang kalau kursor sedikit meleset
  function hideSoon() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 250);
  }

  async function checkAdminStatus() {
    try {
      const res = await fetch("/api/admin/check");
      if (res.ok) setIsAdmin(true);
    } catch (error) {
      console.error("Error checking admin status:", error);
    }
  }

  async function handleLogout() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  const initial = (userName || userEmail || "U").charAt(0).toUpperCase();
  const linkBase =
    "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-ink-muted transition-colors hover:bg-primary-bg hover:text-primary";

  return (
    <>
      {/* Area pemicu di tepi kiri layar (desktop): kursor masuk -> menu muncul */}
      <div
        className="fixed left-0 top-0 z-30 hidden h-screen w-3 md:block"
        onMouseEnter={show}
        aria-hidden
      />

      {/* Tombol menu (selalu terlihat saat menu tertutup; jadi akses utama di layar sentuh) */}
      <button
        onClick={() => setOpen((v) => !v)}
        onMouseEnter={show}
        aria-label="Buka menu"
        className={cn(
          "fixed left-3 top-3 z-30 flex h-10 w-10 items-center justify-center rounded-xl border border-primary/10 bg-white text-primary shadow-md transition-all duration-200 hover:scale-105 active:scale-95",
          open && "pointer-events-none scale-90 opacity-0"
        )}
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Latar gelap tipis, klik untuk menutup */}
      <div
        onClick={() => setOpen(false)}
        className={cn(
          "fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-[1px] transition-opacity duration-300",
          open ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        aria-hidden
      />

      <aside
        onMouseEnter={show}
        onMouseLeave={hideSoon}
        className={cn(
          "fixed left-0 top-0 z-50 flex h-screen w-64 flex-col overflow-y-auto border-r border-primary/10 bg-white p-6 shadow-2xl transition-transform duration-300 ease-out",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <Link href="/dashboard" className="mb-8 flex items-center gap-2 text-xl font-extrabold text-primary">
          <Image src="/logo.png" alt={APP_NAME} width={28} height={28} className="h-7 w-7" />
          {APP_NAME}
        </Link>

        <ul className="flex-1 space-y-1">
          {menu.map((item) => {
            const active = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(linkBase, active && "bg-primary-lighter font-semibold text-primary")}
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        {isAdmin && (
          <div className="my-2 border-t border-primary/10 pt-2">
            <Link
              href="/dashboard/admin"
              className={cn(linkBase, pathname.startsWith("/dashboard/admin") && "bg-primary-lighter font-semibold text-primary")}
            >
              <Shield className="h-5 w-5 shrink-0" />
              <span>Admin</span>
            </Link>
          </div>
        )}

        <div className="mt-auto border-t border-primary/10 pt-4">
          <Link href="/dashboard/settings" className={linkBase}>
            <Settings className="h-5 w-5 shrink-0" /> Pengaturan
          </Link>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium text-ink-muted hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-5 w-5 shrink-0" /> Keluar
          </button>

          <div className="mt-3 flex items-center gap-3 rounded-lg bg-primary-bg px-4 py-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
              {initial}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold">{userName || "Pengguna"}</div>
              <div className="truncate text-xs text-ink-muted">{userEmail}</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}