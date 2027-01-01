import type { Metadata } from "next";
import Link from "next/link";
import { APP_NAME } from "@/lib/brand";
import {
  DRAFT,
  LAST_UPDATED,
  privacy,
  terms,
  type Block,
  type Section,
} from "@/content/kebijakan-privasi";

export const metadata: Metadata = {
  title: `Kebijakan Privasi dan Ketentuan Penggunaan - ${APP_NAME}`,
  // Selama masih draf, jangan diindeks mesin pencari.
  robots: DRAFT ? { index: false, follow: false } : undefined,
};

// Mengubah **teks tebal** menjadi <strong>.
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={i} className="font-semibold text-ink">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

function BlockView({ block }: { block: Block }) {
  if (block.type === "p") {
    return (
      <p className="leading-relaxed text-ink-muted">
        <Rich text={block.text} />
      </p>
    );
  }
  return (
    <ul className="list-disc space-y-2 pl-5 leading-relaxed text-ink-muted">
      {block.items.map((item, i) => (
        <li key={i}>
          <Rich text={item} />
        </li>
      ))}
    </ul>
  );
}

function SectionList({ sections }: { sections: Section[] }) {
  return (
    <div className="space-y-6">
      {sections.map((s) => (
        <section key={s.title} className="space-y-2">
          <h3 className="text-lg font-bold text-ink">{s.title}</h3>
          {s.blocks.map((b, i) => (
            <BlockView key={i} block={b} />
          ))}
        </section>
      ))}
    </div>
  );
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-primary-bg px-6 py-12">
      <div className="mx-auto max-w-3xl rounded-xl bg-white p-8 shadow-softLg sm:p-10">
        <Link href="/login" className="text-sm font-medium text-primary hover:underline">
          &larr; Kembali
        </Link>

        <h1 className="mt-4 text-3xl font-extrabold text-ink">
          Kebijakan Privasi dan Ketentuan Penggunaan
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {APP_NAME} &middot; Terakhir diperbarui: {LAST_UPDATED}
        </p>

        {DRAFT && (
          <div className="mt-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <strong>Draf.</strong> Teks ini belum final dan belum ditinjau psikolog pengelola. Bagian
            bertanda [PERLU DICEK] masih harus dipastikan.
          </div>
        )}

        <nav className="mt-6 flex gap-4 text-sm font-medium text-primary">
          <a href="#privasi" className="hover:underline">Kebijakan Privasi</a>
          <a href="#ketentuan" className="hover:underline">Ketentuan Penggunaan</a>
        </nav>

        <h2 id="privasi" className="mt-10 scroll-mt-6 text-2xl font-bold text-ink">
          Bagian 1. Kebijakan Privasi
        </h2>
        <div className="mt-4">
          <SectionList sections={privacy} />
        </div>

        <h2 id="ketentuan" className="mt-12 scroll-mt-6 text-2xl font-bold text-ink">
          Bagian 2. Ketentuan Penggunaan
        </h2>
        <div className="mt-4">
          <SectionList sections={terms} />
        </div>
      </div>
    </div>
  );
}
