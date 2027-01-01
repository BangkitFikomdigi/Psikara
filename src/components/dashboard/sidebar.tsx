"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { APP_NAME } from "@/lib/brand";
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
  X,
  type LucideIcon,
} from "lucide-react";

type Item = { href: string; label: string; short?: string; icon: LucideIcon };

// Item dengan `short` tampil di menu bawah; sisanya masuk ke "Lainnya" di ponsel.
const menu: Item[] = [
  { href: "/dashboard", label: "Beranda", short: "Beranda", icon: LayoutDashboard },
  { href: "/dashboard/ai", label: "Kawan Psikara", short: "Kawan", icon: Bot },
  { href: "/dashboard/diary", label: "Diary Mood", short: "Diary", icon: BookHeart },
  { href: "/dashboard/screening", label: "Tes Screening", short: "Tes", icon: ClipboardCheck },
  { href: "/dashboard/calendar", label: "Kalender", icon: CalendarDays },
  { href: "/dashboard/library", label: "Perpustakaan", icon: Library },
];
const settings: Item = { href: "/dashboard/settings", label: "Pengaturan", icon: Settings };
const admin: Item = { href: "/dashboard/admin", label: "Admin", icon: Shield };

const rowClass =
  "flex min-h-[2.75rem] w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-base font-medium text-ink/80 transition-colors hover:bg-primary-bg hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";

/** Menu tetap di layar lebar (lg ke atas), menu bawah di ponsel dan tablet. */
export function Sidebar({ userEmail, userName }: { userEmail: string; userName: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const more = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    fetch("/api/admin/check")
      .then((res) => setIsAdmin(res.ok))
      .catch((error) => console.error("Error checking admin status:", error));
  }, []);

  useEffect(() => {
    more.current?.close();
  }, [pathname]);

  async function handleLogout() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  const isActive = (href: string) => (href === "/dashboard" ? pathname === href : pathname.startsWith(href));
  const extras = [...menu.filter((m) => !m.short), ...(isAdmin ? [admin] : []), settings];
  const inExtras = extras.some((m) => isActive(m.href));

  const row = (item: Item) => (
    <li key={item.href}>
      <Link
        href={item.href}
        aria-current={isActive(item.href) ? "page" : undefined}
        className={cn(rowClass, isActive(item.href) && "bg-primary-lighter font-semibold text-primary-dark")}
      >
        <item.icon className="h-5 w-5 shrink-0" aria-hidden />
        {item.label}
      </Link>
    </li>
  );
  const logout = (
    <button type="button" onClick={handleLogout} className={cn(rowClass, "hover:bg-red-50 hover:text-red-700")}>
      <LogOut className="h-5 w-5 shrink-0" aria-hidden /> Keluar
    </button>
  );
  const account = (
    <div className="min-w-0 px-3 py-2">
      <p className="truncate text-base font-semibold text-ink">{userName || "Pengguna"}</p>
      <p className="truncate text-sm text-ink/70">{userEmail}</p>
    </div>
  );

  return (
    <>
      {/* Halaman admin punya sidebar sendiri di layar lebar. */}
      {!pathname.startsWith("/dashboard/admin") && (
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col overflow-y-auto bg-white p-4 lg:flex">
          <Link href="/dashboard" className="mb-6 flex items-center gap-2 px-3 py-2 text-xl font-extrabold text-ink">
            <Image src="/logo.png" alt="" width={32} height={32} className="h-8 w-8" />
            {APP_NAME}
          </Link>
          <nav aria-label="Menu utama" className="flex-1">
            <ul className="space-y-1">{menu.map(row)}</ul>
          </nav>
          <ul className="mt-6 space-y-1">
            {isAdmin && row(admin)}
            {row(settings)}
            <li>{logout}</li>
          </ul>
          <div className="mt-3">{account}</div>
        </aside>
      )}

      <nav aria-label="Menu utama" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="mx-auto grid h-16 max-w-xl grid-cols-5">
          {menu.filter((m) => m.short).map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-1 text-[0.8125rem] font-medium text-ink/75 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
                  isActive(item.href) && "font-bold text-primary"
                )}
              >
                <item.icon className="h-5 w-5" aria-hidden />
                {item.short}
              </Link>
            </li>
          ))}
          <li>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => more.current?.showModal()}
              className={cn(
                "flex h-full w-full flex-col items-center justify-center gap-1 text-[0.8125rem] font-medium text-ink/75 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
                inExtras && "font-bold text-primary"
              )}
            >
              <Menu className="h-5 w-5" aria-hidden />
              Lainnya
            </button>
          </li>
        </ul>
      </nav>

      <dialog
        ref={more}
        aria-label="Menu lainnya"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="fixed inset-x-0 bottom-0 top-auto m-0 mx-auto w-full max-w-xl rounded-t-2xl bg-white p-0 text-ink backdrop:bg-slate-900/40 lg:hidden"
      >
        <div className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <div className="mb-2 flex items-start justify-between gap-3">
            {account}
            <button type="button" onClick={() => more.current?.close()} aria-label="Tutup menu" className="grid h-11 w-11 shrink-0 place-items-center rounded-lg hover:bg-primary-bg">
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
          <ul className="space-y-1">
            {extras.map(row)}
            <li>{logout}</li>
          </ul>
        </div>
      </dialog>
    </>
  );
}
