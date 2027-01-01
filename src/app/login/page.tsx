"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { toast } from "sonner";
import Image from "next/image";
import { APP_NAME } from "@/lib/brand";
import { Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { GoogleButton, OrDivider, GOOGLE_LOGIN_ENABLED } from "@/components/auth/google-button";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [usePassword, setUsePassword] = useState(false);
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
        callbackURL: "/dashboard",
        errorCallbackURL: "/login?magicLinkError=1",
      });

      if (error) {
        toast.error("Tautan masuk gagal dikirim. Coba lagi beberapa saat.");
        return;
      }

      setSentToEmail(email.trim());
      toast.success("Jika email terdaftar, tautan masuk sudah dikirim. Cek inbox atau folder spam.");
    } catch (error) {
      console.error("Gagal meminta tautan login:", error);
      toast.error("Tautan masuk gagal dikirim. Coba lagi beberapa saat.");
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await authClient.signIn.email({ email: email.trim(), password });
      if (error) {
        toast.error(
          "Email atau password salah. Kalau kamu dulu mendaftar lewat Google, gunakan tombol Lanjutkan dengan Google."
        );
        return;
      }

      toast.success("Berhasil masuk! Mengarahkan ke dashboard...");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      console.error("Gagal masuk dengan password:", error);
      toast.error("Gagal masuk. Coba lagi beberapa saat.");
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
        <h1 className="mb-1 text-center text-xl font-bold text-ink">Selamat datang kembali</h1>
        <p className="mb-6 text-center text-sm text-ink-muted">
          Masuk untuk melanjutkan perjalanan kesehatan mentalmu.
        </p>

        {GOOGLE_LOGIN_ENABLED && (
          <>
            <GoogleButton label="Lanjutkan dengan Google" />
            <OrDivider />
          </>
        )}

        <form onSubmit={usePassword ? handlePasswordLogin : handleLogin} className="space-y-4">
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
          {usePassword && (
            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <Input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="pl-9"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
          )}
          <Button type="submit" disabled={loading} className="w-full justify-center">
            {loading
              ? usePassword
                ? "Memproses..."
                : "Mengirim tautan..."
              : usePassword
                ? "Masuk"
                : "Kirim tautan masuk"}
          </Button>
        </form>

        <button
          type="button"
          className="mt-4 w-full text-center text-sm font-semibold text-primary hover:underline"
          onClick={() => {
            setUsePassword((current) => !current);
            setSentToEmail("");
          }}
        >
          {usePassword ? "Gunakan tautan email saja" : "Atau masuk dengan password"}
        </button>

        {sentToEmail && (
          <p role="status" className="mt-4 text-center text-sm text-ink-muted">
            Jika email ini terdaftar, tautan masuk sudah dikirim ke {sentToEmail}. Cek inbox atau
            folder spam.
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
          Belum punya akun?{" "}
          <Link href="/register" className="font-semibold text-primary hover:underline">
            Daftar sekarang
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
