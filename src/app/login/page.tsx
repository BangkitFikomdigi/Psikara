"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { toast } from "sonner";
import Image from "next/image";
import { APP_NAME } from "@/lib/brand";
import { Mail, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { GoogleButton, OrDivider, GOOGLE_LOGIN_ENABLED } from "@/components/auth/google-button";

export default function LoginPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [sentToEmail, setSentToEmail] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("magicLinkError")) {
      toast.error("Tautan masuk tidak valid atau sudah kedaluwarsa. Minta tautan baru.");
    }
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await authClient.signIn.magicLink({
        email: email.trim(),
        name: name.trim(),
        callbackURL: "/dashboard",
        errorCallbackURL: "/login?magicLinkError=1",
      });

      if (error) {
        toast.error("Tautan masuk gagal dikirim. Coba lagi beberapa saat.");
        return;
      }

      setSentToEmail(email.trim());
      toast.success("Tautan email dikirim jika alamat bisa digunakan. Cek inbox atau folder spam.");
    } catch (error) {
      console.error("Gagal meminta tautan login:", error);
      toast.error("Tautan masuk gagal dikirim. Coba lagi beberapa saat.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-primary-bg px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md rounded-xl bg-white p-8 shadow-softLg"
      >
        <Link href="/" className="mb-6 flex items-center justify-center gap-2 text-2xl font-extrabold text-primary">
          <Image src="/logo.png" alt={APP_NAME} width={28} height={28} className="h-7 w-7" />
          {APP_NAME}
        </Link>
        <h1 className="mb-1 text-center text-xl font-bold text-ink">Masuk atau buat akun</h1>
        <p className="mb-6 text-center text-sm text-ink-muted">
          Masukkan nama dan email. Kami akan mengirim tautan untuk masuk atau membuat akun.
        </p>

        {GOOGLE_LOGIN_ENABLED && (
          <>
            <GoogleButton label="Lanjutkan dengan Google" />
            <OrDivider />
          </>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <Label htmlFor="name">Nama Lengkap</Label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <Input
                id="name"
                required
                autoComplete="name"
                placeholder="Nama kamu"
                className="pl-9"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSentToEmail("");
                }}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <Input
                id="email"
                type="email"
                required
                autoComplete="email"
                placeholder="masukkan@email.com"
                className="pl-9"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSentToEmail("");
                }}
              />
            </div>
          </div>
          <Button type="submit" disabled={loading} className="w-full justify-center">
            {loading ? "Mengirim tautan..." : "Kirim tautan masuk"}
          </Button>
        </form>

        {sentToEmail && (
          <p role="status" className="mt-4 text-center text-sm text-ink-muted">
            Tautan dikirim ke {sentToEmail} jika alamat bisa digunakan. Klik tautan untuk masuk atau
            membuat akun.
          </p>
        )}

        <p className="mt-5 text-center text-xs text-ink-muted">
          Dengan melanjutkan, kamu menyetujui{" "}
          <Link href="/kebijakan-privasi" className="font-medium text-primary hover:underline">
            Kebijakan Privasi
          </Link>{" "}
          kami.
        </p>

        <p className="mt-4 text-center text-sm text-ink-muted">
          Mau daftar dengan formulir khusus?{" "}
          <Link href="/register" className="font-semibold text-primary hover:underline">
            Daftar sekarang
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
