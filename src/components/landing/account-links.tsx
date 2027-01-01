"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Proxy mengalihkan /login dan /register ke dashboard untuk pengguna yang sudah
// login, jadi untuk mereka tombolnya langsung menuju dashboard.

export function HeaderAccount() {
  const { data: session } = useSession();
  if (session) {
    return <Link href="/dashboard" className={cn(buttonVariants({ size: "sm" }), "text-base")}>Buka dashboard</Link>;
  }
  return (
    <>
      <Link href="/login" className="rounded py-2 text-base font-medium text-ink underline-offset-4 hover:underline">Masuk</Link>
      <Link href="/register" className={cn(buttonVariants({ size: "sm" }), "text-base")}>Daftar</Link>
    </>
  );
}

export function StartButton({ to = "/dashboard", label = "Buat akun gratis", className }: { to?: string; label?: string; className?: string }) {
  const { data: session } = useSession();
  return (
    <Link href={session ? to : "/register"} className={cn(buttonVariants({ size: "lg" }), "text-lg", className)}>
      {session ? "Buka dashboard" : label}
    </Link>
  );
}
