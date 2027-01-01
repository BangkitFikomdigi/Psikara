"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { toast } from "sonner";
import Image from "next/image";
import { APP_NAME } from "@/lib/brand";
import { Mail, Lock, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { GoogleButton, OrDivider, GOOGLE_LOGIN_ENABLED } from "@/components/auth/google-button";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();

    if (password.length < 6) {
      toast.error("Password minimal 6 karakter.");
      return;
    }

    setLoading(true);
    const { error } = await authClient.signUp.email({ email, password, name });
    setLoading(false);

    if (error) {
      const sudahAda = error.message?.toLowerCase().includes("already exists");
      toast.error(
        sudahAda
          ? "Email ini sudah terdaftar. Coba masuk, atau gunakan tombol Daftar dengan Google."
          : error.message ?? "Gagal membuat akun."
      );
      return;
    }
    // autoSignIn aktif di konfigurasi Better Auth, jadi user langsung
    // punya session setelah daftar — tidak perlu verifikasi email di local dev.
    toast.success("Akun berhasil dibuat! Mengarahkan ke dashboard...");
    router.push("/dashboard");
    router.refresh();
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
        <h1 className="mb-1 text-center text-xl font-bold text-ink">Buat akun baru </h1>
        <p className="mb-6 text-center text-sm text-ink-muted">
          Mulai jaga kesehatan mentalmu bersama {APP_NAME}.
        </p>

        {GOOGLE_LOGIN_ENABLED && (
          <>
            <GoogleButton label="Daftar dengan Google" />
            <OrDivider />
          </>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <Label htmlFor="name">Nama Lengkap</Label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <Input
                id="name"
                required
                placeholder="Nama kamu"
                className="pl-9"
                value={name}
                onChange={(e) => setName(e.target.value)}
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
                placeholder="masukkan@email.com"
                className="pl-9"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <Input
                id="password"
                type="password"
                required
                placeholder="Minimal 6 karakter"
                className="pl-9"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>
          <Button type="submit" disabled={loading} className="w-full justify-center">
            {loading ? "Memproses..." : "Daftar"}
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-ink-muted">
          Dengan melanjutkan, kamu menyetujui{" "}
          <Link href="/kebijakan-privasi" className="font-medium text-primary hover:underline">
            Kebijakan Privasi
          </Link>{" "}
          kami.
        </p>

        <p className="mt-4 text-center text-sm text-ink-muted">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Masuk di sini
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
