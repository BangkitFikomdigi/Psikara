"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";

type Row = {
  id: string;
  name: string;
  email: string;
  mood_score: number;
  stress_score: number;
  sleep_score: number;
  mood_emoji: string | null;
  created_at: string;
};

export default function AdminEntriMood() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/entries")
      .then((r) => r.json())
      .then((d) => setRows(d.entries || []))
      .catch((error) => console.error("Gagal memuat data:", error))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-10">Loading...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-ink">Entri Mood</h1>
        <p className="text-ink-muted">Total entri: {rows.length}. Hanya dari pengguna yang mengizinkan akses psikolog.</p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-primary-bg border-b">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-ink">Pengguna</th>
                <th className="px-6 py-3 text-left font-semibold text-ink">Mood</th>
                <th className="px-6 py-3 text-left font-semibold text-ink">Stress</th>
                <th className="px-6 py-3 text-left font-semibold text-ink">Sleep</th>
                <th className="px-6 py-3 text-left font-semibold text-ink">Tanggal</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-ink-muted">
                    Belum ada entri dari pengguna yang mengizinkan
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="hover:bg-primary-bg/40 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-ink">{r.name}</div>
                      <div className="text-xs text-ink-muted">{r.email}</div>
                    </td>
                    <td className="px-6 py-4">{r.mood_emoji ?? ""} {r.mood_score}/10</td>
                    <td className="px-6 py-4">{r.stress_score}/10</td>
                    <td className="px-6 py-4">{r.sleep_score}/10</td>
                    <td className="px-6 py-4 text-ink-muted text-xs">{new Date(r.created_at).toLocaleDateString("id-ID")}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
