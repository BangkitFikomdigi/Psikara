"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { toast } from "sonner";
import Image from "next/image";
import { APP_NAME } from "@/lib/brand";
import { Button } from "@/components/ui/button";

export default function ConsentPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [agree, setAgree] = useState(false);
  const [psychologist, setPsychologist] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/consent")
      .then(async (r) => {
        if (r.status === 401) {
          router.replace("/login");
          return;
        }
        const d = await r.json();
        if (d.accepted) router.replace("/dashboard");
        else setChecking(false);
      })
      .catch(() => setChecking(false));
  }, [router]);

  async function submit() {
    if (!agree) return;
    setSaving(true);
    const res = await fetch("/api/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ adult: true, acceptTerms: true, psychologistAccess: psychologist }),
    });
    setSaving(false);
    if (!res.ok) {
      toast.error("Gagal menyimpan persetujuan. Coba lagi.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  if (checking) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-ink-muted">Memuat...</div>;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-primary-bg px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md rounded-xl bg-white p-8 shadow-softLg"
      >
        <div className="mb-6 flex items-center justify-center gap-2 text-2xl font-extrabold text-primary">
          <Image src="/logo.png" alt={APP_NAME} width={28} height={28} className="h-7 w-7" />
          {APP_NAME}
        </div>
        <h1 className="mb-1 text-center text-xl font-bold text-ink">Satu langkah lagi</h1>
        <p className="mb-6 text-center text-sm text-ink-muted">Baca dan setujui sebelum mulai memakai {APP_NAME}.</p>

        <div className="space-y-4 rounded-xl border border-primary-lighter p-4">
          <label className="flex cursor-pointer items-start gap-3 text-sm text-ink">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
            />
            <span>
              Saya berusia <b>18 tahun atau lebih</b> dan menyetujui{" "}
              <Link href="/kebijakan-privasi" target="_blank" className="font-semibold text-primary hover:underline">
                Kebijakan Privasi dan Ketentuan Penggunaan
              </Link>
              .
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-3 text-sm text-ink">
            <input
              type="checkbox"
              checked={psychologist}
              onChange={(e) => setPsychologist(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
            />
            <span>
              <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Opsional</span>
              <br />
              Saya mengizinkan psikolog pengelola melihat <b>diary mood, jurnal, dan hasil screening</b> saya
              beserta nama dan email. Izin ini bisa saya cabut kapan saja di Pengaturan.
            </span>
          </label>
        </div>

        <Button onClick={submit} disabled={!agree || saving} className="mt-6 w-full justify-center">
          {saving ? "Menyimpan..." : "Lanjutkan"}
        </Button>
      </motion.div>
    </div>
  );
}
