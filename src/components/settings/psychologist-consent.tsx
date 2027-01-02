"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";

export function PsychologistConsentToggle() {
  const [value, setValue] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/consent")
      .then((r) => r.json())
      .then((d) => setValue(d.psychologistAccess === true))
      .catch(() => setValue(false));
  }, []);

  async function change(next: boolean) {
    setSaving(true);
    const res = await fetch("/api/consent", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ psychologistAccess: next }),
    });
    setSaving(false);
    if (!res.ok) {
      toast.error("Gagal menyimpan pengaturan.");
      return;
    }
    setValue(next);
    toast.success(next ? "Akses psikolog diaktifkan." : "Akses psikolog dicabut.");
  }

  return (
    <Card className="space-y-2">
      <h3 className="font-bold text-ink">Akses psikolog pengelola</h3>
      <label className="flex cursor-pointer items-start gap-3 text-sm text-ink">
        <input
          type="checkbox"
          checked={value === true}
          disabled={value === null || saving}
          onChange={(e) => change(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
        />
        <span>
          Izinkan psikolog pengelola melihat diary mood, jurnal, dan hasil screening saya beserta nama dan email.
          Isi chat dengan asisten AI tidak ditampilkan.
        </span>
      </label>
    </Card>
  );
}
