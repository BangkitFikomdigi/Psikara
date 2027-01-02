"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";

type Row = {
  id: string;
  name: string;
  email: string;
  source: string;
  title: string | null;
  content: string;
  created_at: string;
};

export default function AdminJurnal() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/journals")
      .then((r) => r.json())
      .then((d) => setRows(d.journals || []))
      .catch((error) => console.error("Gagal memuat data:", error))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-10">Loading...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-ink">Jurnal</h1>
        <p className="text-ink-muted">Total tulisan: {rows.length}. Hanya dari pengguna yang mengizinkan akses psikolog.</p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-primary-bg border-b">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-ink">Pengguna</th>
                <th className="px-6 py-3 text-left font-semibold text-ink">Jenis</th>
                <th className="px-6 py-3 text-left font-semibold text-ink">Isi</th>
                <th className="px-6 py-3 text-left font-semibold text-ink">Tanggal</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-ink-muted">
                    Belum ada tulisan dari pengguna yang mengizinkan
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="hover:bg-primary-bg/40 transition-colors align-top">
                    <td className="px-6 py-4">
                      <div className="font-medium text-ink">{r.name}</div>
                      <div className="text-xs text-ink-muted">{r.email}</div>
                    </td>
                    <td className="px-6 py-4 text-ink-muted">{r.source}</td>
                    <td className="px-6 py-4 max-w-md">
                      {r.title && <div className="font-medium text-ink">{r.title}</div>}
                      <div className="line-clamp-3 whitespace-pre-line text-ink-muted">{r.content}</div>
                    </td>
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
