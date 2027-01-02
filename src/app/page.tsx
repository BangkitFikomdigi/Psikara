import Link from "next/link";
import Image from "next/image";
import { APP_NAME } from "@/lib/brand";
import { MOODS } from "@/lib/moods";
import { tests } from "@/lib/screening-data";
import { articles, articleLink } from "@/lib/library-data";
import { HeaderAccount, StartButton } from "@/components/landing/account-links";
import { Fishbowl } from "@/components/landing/fishbowl";
import { MoodDemo } from "@/components/landing/mood-demo";
import { WeekDemo } from "@/components/landing/week-demo";
import { QuestionDemo } from "@/components/landing/question-demo";

const navLinks = [
  { href: "#diary", label: "Diary mood" },
  { href: "#kawan", label: "Teman ngobrol" },
  { href: "#tes", label: "Tes screening" },
  { href: "#privasi", label: "Privasi" },
];

const chat = [
  { from: "kamu", text: "Besok presentasi dan aku takut banget salah ngomong." },
  { from: "kawan", text: "Wajar kalau kamu tegang, apalagi ini penting buatmu. Bagian mana yang paling kamu khawatirkan?" },
  { from: "kamu", text: "Takut nge-blank di depan kelas." },
  { from: "kawan", text: "Kita siapkan pegangan kecil, ya. Coba tulis satu kalimat pembuka yang bisa kamu baca kalau tiba-tiba lupa." },
];

// Dicocokkan dengan kode: src/app/api/admin, src/lib/consent.ts, dan src/lib/ai/gemini.ts.
// Kalau akses admin atau penyedia AI berubah, perbarui juga bagian ini.
const privacy = [
  { what: "Mood, jurnal, dan hasil tes", who: "Tersimpan di akunmu. Admin dan psikolog pengelola Psikara hanya bisa melihatnya, beserta nama dan emailmu, kalau kamu mengizinkan. Izin ini bisa kamu cabut kapan saja di Pengaturan." },
  { what: "Obrolan dengan AI", who: "Tersimpan di akunmu. Isinya dikirim ke Google Gemini untuk membuat balasan, dan tidak ditampilkan di halaman admin." },
];

// Foto sementara: ilustrasi hewan. Ganti `photo` kalau foto asli sudah ada.
const team: { photo: string; name: string; role: string; handle?: string }[] = [
  { photo: "/team/kucing.svg", name: "Caesar Ryo Firza Suprapto", role: "Fullstack Developer" },
  { photo: "/team/rubah.svg", name: "Annas Khoirul Amri", role: "UI/UX Designer" },
  { photo: "/team/kelinci.svg", name: "Nazwa Arifin", role: "Backend Developer", handle: "@wawa.nwaa" },
  { photo: "/team/panda.svg", name: "Shulha Diyana", role: "Frontend Developer", handle: "@rchldrgn" },
];

const fullBowl = [4, 3, 3, 2, 1, 2, 1, 0, 1].map((m, id) => ({ id, mood: MOODS[m] }));
const shelf = ["adhd-02", "adhd-08", "adhd-10", "adhd-11"].flatMap((id) => articles.filter((a) => a.id === id));

const wrap = "mx-auto w-full max-w-7xl px-5 sm:px-8";
const h2 = "text-balance text-[clamp(2rem,4.6vw,3.75rem)] font-bold leading-[1.08] tracking-[-0.02em]";

export default function LandingPage() {
  return (
    <>
      <div className="bg-[#c5e3f3] text-ink">
        <header className={`${wrap} flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4`}>
          <Link href="/" className="flex items-center gap-2 text-2xl font-extrabold">
            <Image src="/logo.png" alt="" width={36} height={36} className="h-9 w-9" priority />
            {APP_NAME}
          </Link>
          <nav aria-label="Bagian halaman" className="hidden gap-7 lg:flex">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} className="rounded py-2 text-base font-medium underline-offset-4 hover:underline">
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <HeaderAccount />
          </div>
        </header>
      </div>

      <main className="text-ink">
        <div className="bg-[#c5e3f3]">
        <section className={`${wrap} grid items-center gap-10 pb-14 pt-6 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[1fr_1.05fr] lg:gap-8 lg:pb-10 lg:pt-0`}>
          <div>
            <h1 className="text-balance text-[clamp(2.5rem,6.2vw,5.5rem)] font-extrabold leading-[1.02] tracking-[-0.03em]">
              Isi akuarium dengan perasaanmu
            </h1>
            <p className="mt-5 max-w-[34ch] text-lg leading-relaxed sm:text-xl">
              {APP_NAME} adalah diary mood gratis. Setiap perasaan yang kamu catat menjadi satu lapisan warna.
            </p>
            <StartButton className="mt-7" />
          </div>
          <MoodDemo />
        </section>
        </div>

        <section id="diary" className={`${wrap} scroll-mt-6 py-20 sm:py-28`}>
          <div className="mb-12 max-w-3xl">
            <h2 className={h2}>Lihat hari mana yang terasa berat</h2>
            <p className="mt-5 max-w-[55ch] text-lg leading-relaxed text-ink/75">
              Tambahkan catatan pada mood harianmu. Nanti kamu bisa membuka kembali apa yang terjadi hari itu.
            </p>
          </div>
          <WeekDemo />
        </section>

        <section id="kawan" className="scroll-mt-0 bg-[#123a5c] py-20 text-white sm:py-28">
          <div className={`${wrap} grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20`}>
            <div>
              <h2 className={h2}>Cerita ke Kawan {APP_NAME}</h2>
              <p className="mt-5 max-w-[42ch] text-lg leading-relaxed text-white/85">
                Kawan {APP_NAME} adalah AI, bukan manusia. Ia menanggapi ceritamu dalam bahasa Indonesia dan tidak
                memberi diagnosis.
              </p>
              <StartButton
                to="/dashboard/ai"
                label="Daftar untuk ngobrol"
                className="mt-8 bg-white text-ink hover:bg-[#c5e3f3] focus-visible:ring-white focus-visible:ring-offset-[#123a5c]"
              />
            </div>
            <figure>
              <ol className="grid gap-4 text-lg leading-relaxed sm:text-xl">
                {chat.map((c) => (
                  <li
                    key={c.text}
                    className={
                      c.from === "kamu"
                        ? "ml-auto max-w-[85%] rounded-3xl rounded-br-md bg-[#c5e3f3] px-6 py-4 text-ink"
                        : "mr-auto max-w-[88%] rounded-3xl rounded-bl-md bg-[#1f5480] px-6 py-4"
                    }
                  >
                    <span className="sr-only">{c.from === "kamu" ? "Kamu: " : `Kawan ${APP_NAME}: `}</span>
                    {c.text}
                  </li>
                ))}
              </ol>
              <figcaption className="mt-5 text-base text-white/75">Contoh percakapan. Balasan sebenarnya bisa berbeda.</figcaption>
            </figure>
          </div>
        </section>

        <section id="tes" className="scroll-mt-0 bg-[#e6f2f9] py-20 sm:py-28">
          <div className={`${wrap} grid gap-12 lg:grid-cols-[7fr_5fr] lg:gap-20`}>
            <div className="order-2 lg:order-1">
              <QuestionDemo />
            </div>
            <div className="order-1 lg:order-2">
              <h2 className={h2}>Cek gejala dengan dua tes singkat</h2>
              <dl className="mt-8 grid gap-6 text-lg">
                {[
                  { test: tests.phq9, about: "gejala depresi" },
                  { test: tests.gad7, about: "gejala kecemasan" },
                ].map(({ test, about }) => (
                  <div key={test.id}>
                    <dt className="text-2xl font-bold">{test.title}</dt>
                    <dd className="mt-1 text-ink/75">
                      {test.questions.length} pertanyaan tentang {about}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-8 max-w-[42ch] text-lg leading-relaxed text-ink/75">
                Hasilnya bisa kamu unduh sebagai PDF, misalnya untuk dibawa ke psikolog. Tes ini bukan diagnosis.
              </p>
            </div>
          </div>
        </section>

        <section id="bacaan" className={`${wrap} scroll-mt-6 py-20 sm:py-28`}>
          <h2 className={`${h2} max-w-3xl`}>Baca {articles.length} panduan tentang ADHD</h2>
          <p className="mt-5 max-w-[55ch] text-lg leading-relaxed text-ink/75">
            Untuk remaja, orang dewasa, orang tua, dan guru. Semua panduan berbahasa Inggris. Ini empat di antaranya.
          </p>
          <ul className="mt-10 grid gap-1">
            {shelf.map((a) => (
              <li key={a.id}>
                <a
                  href={articleLink(a)}
                  target="_blank"
                  rel="noreferrer"
                  className="grid gap-1 rounded-xl py-4 transition-colors hover:bg-[#e6f2f9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary sm:-mx-5 sm:px-5 lg:grid-cols-[1fr_20rem] lg:items-baseline lg:gap-10"
                >
                  <span lang="en" className="text-xl font-semibold leading-snug sm:text-2xl">{a.title}</span>
                  <span lang="en" className="text-base text-ink/70">{a.author}</span>
                  <span className="sr-only">(cari di Google, tab baru)</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-base text-ink/70">Setiap judul membuka pencarian Google di tab baru.</p>
        </section>

        <section id="privasi" className="scroll-mt-0 bg-[#dcefd9] py-20 sm:py-28">
          <div className={wrap}>
            <h2 className={`${h2} max-w-3xl`}>Siapa yang bisa melihat catatanmu</h2>
            <dl className="mt-12 grid gap-9">
              {privacy.map((p) => (
                <div key={p.what} className="grid gap-2 lg:grid-cols-[5fr_7fr] lg:gap-20">
                  <dt className="text-xl font-bold sm:text-2xl">{p.what}</dt>
                  <dd className="max-w-[48ch] text-lg leading-relaxed sm:text-xl">{p.who}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="darurat" className={`${wrap} scroll-mt-6 py-20 sm:py-28`}>
          <div className="grid items-end gap-8 lg:grid-cols-[7fr_5fr] lg:gap-20">
            <div>
              <h2 className="max-w-[24ch] text-balance text-2xl font-bold leading-snug sm:text-3xl">
                Kalau kamu dalam bahaya atau ingin menyakiti diri, telepon sekarang
              </h2>
              <a
                href="tel:119,8"
                className="mt-4 inline-block whitespace-nowrap rounded-lg text-[clamp(3rem,10vw,8.5rem)] font-extrabold leading-none tracking-[-0.04em] text-[#b42335] underline-offset-8 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b42335]"
              >
                119 ext. 8
              </a>
            </div>
            <p className="max-w-[40ch] text-lg leading-relaxed text-ink/80 lg:pb-3">
              Itu nomor Layanan Sejiwa. Kamu juga bisa menghubungi psikolog, psikiater, atau orang terdekat yang kamu
              percaya. {APP_NAME} tidak menggantikan bantuan mereka.
            </p>
          </div>
        </section>

        <section id="tim" className={`${wrap} scroll-mt-6 pb-20 sm:pb-28`}>
          <h2 className={`${h2} max-w-3xl`}>Dibuat oleh empat mahasiswa Informatika</h2>
          <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {team.map((m) => (
              <li key={m.name} className="flex items-center gap-5">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full bg-[#e6f2f9]">
                  <Image src={m.photo} alt="" fill sizes="96px" className="object-cover" />
                </div>
                <div className="min-w-0">
                <p className="text-lg font-bold leading-snug">{m.name}</p>
                <p className="text-base text-ink/75">{m.role}</p>
                {m.handle && <p className="break-words text-base text-ink/75">{m.handle}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="overflow-hidden bg-[#c5e3f3]">
          <div className={`${wrap} grid items-center gap-10 pt-16 lg:grid-cols-2 lg:pt-0`}>
            <div className="lg:py-28">
              <h2 className={h2}>Mulai dengan perasaan hari ini</h2>
              <p className="mt-5 max-w-[38ch] text-lg leading-relaxed">
                Cukup nama dan email, tanpa password. Kami kirim tautan masuk ke emailmu, lalu kamu bisa mencatat mood pertamamu.
              </p>
              <StartButton className="mt-7" />
            </div>
            <Fishbowl
              layers={fullBowl}
              label="Akuarium yang hampir penuh dengan sembilan lapisan warna mood"
              className="mx-auto -mb-[22%] block h-auto w-full max-w-[34rem] lg:-mb-[14%] lg:mt-12"
            />
          </div>
        </section>
      </main>

      <footer className="bg-[#123a5c] py-12 text-white">
        <div className={`${wrap} flex flex-wrap justify-between gap-x-12 gap-y-6`}>
          <div>
            <p className="text-xl font-bold">{APP_NAME}</p>
            <p className="mt-1 text-base text-white/80">&copy; 2026, Informatika Angkatan 2024</p>
          </div>
          <nav aria-label="Navigasi bawah" className="flex flex-wrap gap-x-7 gap-y-1">
            {[...navLinks, { href: "#darurat", label: "Bantuan darurat" }, { href: "#tim", label: "Tim" }].map((l) => (
              <a key={l.href} href={l.href} className="rounded py-2 text-base underline-offset-4 hover:underline">
                {l.label}
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </>
  );
}
