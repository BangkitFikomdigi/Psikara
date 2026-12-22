"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import Image from "next/image";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/brand";
import { useSession } from "@/lib/auth-client";
import { MOODS } from "@/lib/moods";
import { InteractiveAquarium } from "@/app/dashboard/interactive-aquarium";
import {
  Bot,
  BookOpen,
  ClipboardCheck,
  Lock,
  LineChart,
  Smartphone,
  HeartPulse,
  ArrowRight,
  UserPlus,
  MousePointerClick,
  Sparkles,
  TrendingUp,
  Phone,
} from "lucide-react";

const whyItems = [
  { icon: Bot, title: "AI yang Empatik", desc: "Kawan Psikara siap mendengarkan ceritamu dan merespons dengan hangat, kapan pun kamu butuh.", from: "from-blue-500", to: "to-indigo-500", glow: "rgba(59,130,246,0.45)" },
  { icon: LineChart, title: "Pantau Perkembangan", desc: "Lihat tren mood mingguan, streak, dan kalender mood dalam satu dashboard.", from: "from-emerald-500", to: "to-teal-500", glow: "rgba(16,185,129,0.45)" },
  { icon: BookOpen, title: "Bacaan Pilihan", desc: "Kumpulan panduan dan artikel kesehatan mental dari sumber tepercaya.", from: "from-amber-500", to: "to-orange-500", glow: "rgba(245,158,11,0.45)" },
  { icon: ClipboardCheck, title: "Screening Mandiri", desc: "Isi tes PHQ-9 (depresi) dan GAD-7 (kecemasan), lalu unduh hasilnya sebagai PDF.", from: "from-violet-500", to: "to-purple-500", glow: "rgba(139,92,246,0.45)" },
  { icon: Lock, title: "Akun Pribadi", desc: "Diary, jurnal, dan riwayat percakapanmu tersimpan di akunmu sendiri dan tidak dibagikan ke pihak luar.", from: "from-rose-500", to: "to-pink-500", glow: "rgba(244,63,94,0.45)" },
  { icon: Smartphone, title: "Akses Kapan Saja", desc: "Buka di ponsel, tablet, atau laptop, tanpa perlu memasang aplikasi.", from: "from-cyan-500", to: "to-sky-500", glow: "rgba(6,182,212,0.45)" },
];

// TODO: ganti nama & handle anggota 1 dan 2 dengan data asli.
const team = [
  { photo: "/team/Upin.jpeg", handle: "@nama.anggota1", name: "Nama Anggota 1", role: "Fullstack Developer", from: "from-blue-500", to: "to-indigo-500" },
  { photo: "/team/ipin.jpeg", handle: "@nama.anggota2", name: "Nama Anggota 2", role: "UI/UX Designer", from: "from-emerald-500", to: "to-teal-500" },
  { photo: "/team/apin.jpeg", handle: "@wawa.nwaa", name: "Nazwa Arifin", role: "Backend Developer", from: "from-amber-500", to: "to-orange-500" },
  { photo: "/team/nana.jpeg", handle: "@rchldrgn", name: "Shulha Diyana", role: "Frontend Developer", from: "from-violet-500", to: "to-purple-500" },
];

const steps = [
  { num: "1", icon: UserPlus, title: "Daftar atau Masuk", desc: "Buat akun gratis dengan email dan password." },
  { num: "2", icon: MousePointerClick, title: "Pilih Fitur", desc: "Kawan Psikara, Diary Mood, Perpustakaan, atau Tes Screening." },
  { num: "3", icon: Sparkles, title: "Mulai Gunakan", desc: "Ngobrol dengan AI, catat mood, baca artikel, atau ikuti tes." },
  { num: "4", icon: TrendingUp, title: "Pantau Perkembangan", desc: "Lihat riwayat dan tren kesehatan mentalmu di dashboard." },
];

const navLinks = [
  { href: "#tentang", label: "Tentang" },
  { href: "#kenapa", label: `Kenapa ${APP_NAME}` },
  { href: "#cara", label: "Cara Penggunaan" },
  { href: "#profil", label: "Tim" },
];

// Contoh isi akuarium untuk ilustrasi: beberapa mood dari sedih ke bahagia.
const demoMoodColors = [MOODS[3], MOODS[2], MOODS[2], MOODS[1], MOODS[1], MOODS[0], MOODS[1]].map((m) => m.color);

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  // Sudah login: tombol Masuk/Daftar diganti "Buka Dashboard", karena proxy
  // memang mengalihkan /login dan /register ke dashboard untuk pengguna yang sudah login.
  const { data: session } = useSession();
  const loggedIn = !!session;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* NAVBAR */}
      <header
        className={`sticky inset-x-0 z-50 transition-all duration-500 ease-out ${
          scrolled ? "top-4 px-4" : "top-0 px-0"
        }`}
      >
        <motion.nav
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 90, damping: 14, delay: 0.1 }}
          className={`mx-auto border bg-white/90 backdrop-blur-md transition-all duration-500 ease-out ${
            scrolled
              ? "max-w-6xl rounded-full border-primary/10 shadow-softLg"
              : "max-w-full rounded-none border-x-0 border-t-0 border-b-primary/10 shadow-none"
          }`}
        >
          <div className="flex items-center justify-between gap-3 px-6 py-3.5">
            <Link href="/" className="flex items-center gap-2 text-2xl font-extrabold text-primary">
              <Image src="/logo.png" alt="" width={32} height={32} className="h-8 w-8" priority />
              {APP_NAME}
            </Link>

            <ul className="hidden flex-1 items-center justify-center gap-8 md:flex">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-sm font-medium text-ink transition-colors hover:text-primary">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-4 md:gap-6">
              {loggedIn ? (
                <Link href="/dashboard" className={buttonVariants({ size: "sm" })}>
                  Buka Dashboard
                </Link>
              ) : (
                <>
                  <Link href="/login" className="text-sm font-medium text-ink transition-colors hover:text-primary">
                    Masuk
                  </Link>
                  <Link href="/register" className={buttonVariants({ size: "sm" })}>
                    Daftar
                  </Link>
                </>
              )}
            </div>
          </div>
        </motion.nav>
      </header>

      <main>
        {/* HERO */}
        <div className="relative overflow-hidden bg-white">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(37,99,235,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(37,99,235,0.12) 1px, transparent 1px)",
              backgroundSize: "56px 56px",
              maskImage: "radial-gradient(ellipse 80% 60% at 50% 0%, black 40%, transparent 100%)",
              WebkitMaskImage: "radial-gradient(ellipse 80% 60% at 50% 0%, black 40%, transparent 100%)",
            }}
          />
          <div className="pointer-events-none absolute left-1/2 top-24 h-[420px] w-[720px] max-w-full -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />

          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="relative mx-auto max-w-5xl px-6 py-16 text-center sm:py-20"
          >
            <h1
              className="mx-auto mb-5 max-w-4xl text-balance font-extrabold leading-[1.15] tracking-tight text-ink"
              style={{ fontSize: "clamp(2rem, 5.4vw, 3.75rem)" }}
            >
              Jaga <span className="text-gradient">Kesehatan Mentalmu</span> bersama{" "}
              <span className="text-gradient">{APP_NAME}.</span>
            </h1>
            <p className="mx-auto mb-10 max-w-xl text-base text-ink-muted sm:text-lg">
              Teman harian untuk mengenali perasaanmu: ngobrol dengan AI yang empatik, catat mood dan
              jurnal, baca artikel psikologi, dan lakukan tes screening.
            </p>

            {/* Kartu contoh percakapan dengan Kawan Psikara */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative mx-auto max-w-2xl"
            >
              <div className="absolute -inset-1.5 rounded-[30px] bg-gradient-to-r from-primary via-secondary to-primary opacity-30 blur-xl" />
              <div className="relative rounded-3xl border border-primary/10 bg-white/80 p-2 shadow-softLg backdrop-blur-xl">
                <div className="rounded-2xl border border-primary/10 bg-white px-5 py-6 text-left sm:px-7 sm:py-7">
                  <div className="mb-5 flex items-center gap-3">
                    <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-white shadow-md">
                      <Bot className="h-5 w-5" />
                      <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-400" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-ink">Kawan {APP_NAME}</p>
                      <p className="flex items-center gap-1 text-xs font-medium text-emerald-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 motion-safe:animate-pulse" />
                        Siap mendengarkanmu
                      </p>
                    </div>
                  </div>

                  <div className="mb-4 max-w-[85%] rounded-2xl rounded-tl-sm bg-primary-bg px-4 py-3 text-sm text-ink">
                    Hai, aku Kawan {APP_NAME}. Ada yang ingin kamu ceritakan hari ini? 💙
                  </div>

                  <Link
                    href={loggedIn ? "/dashboard/ai" : "/register"}
                    className="flex items-center gap-2 rounded-full border border-primary/15 bg-white px-2 py-2 shadow-sm transition-colors hover:border-primary/40 sm:gap-3 sm:px-3"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-bg text-primary">
                      <Sparkles className="h-4 w-4" />
                    </span>
                    <span className="flex-1 truncate text-sm text-ink-muted sm:text-base">
                      Ceritakan mood, stres, atau harimu&hellip;
                    </span>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-white shadow-md">
                      <ArrowRight className="h-4 w-4" />
                      <span className="sr-only">{loggedIn ? "Buka Kawan Psikara" : "Daftar untuk mulai ngobrol"}</span>
                    </span>
                  </Link>
                </div>
              </div>
            </motion.div>

            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link href={loggedIn ? "/dashboard" : "/register"} className={buttonVariants({ size: "lg" })}>
                {loggedIn ? "Buka Dashboard" : "Mulai Gratis"}
              </Link>
              <a href="#tentang" className={buttonVariants({ size: "lg", variant: "outline" })}>
                Pelajari Lebih Lanjut
              </a>
            </div>
          </motion.section>
        </div>

        {/* TENTANG */}
        <section id="tentang" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-16">
          <h2 className="mb-3 text-center text-3xl font-bold text-ink">Tentang {APP_NAME}</h2>
          <p className="mx-auto mb-10 max-w-xl text-center text-ink-muted">
            Platform kesehatan mental yang membantumu memahami dan menjaga perasaanmu dengan cara yang
            mudah dan personal.
          </p>
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-ink">Kesehatan Mental untuk Semua</h3>
              <p className="leading-relaxed text-ink-muted">
                Kami percaya setiap orang berhak punya alat sederhana untuk merasa lebih baik.{" "}
                {APP_NAME} menggabungkan AI pendamping, diary mood, perpustakaan bacaan, dan tes screening
                dalam satu tempat.
              </p>
              <p className="leading-relaxed text-ink-muted">
                Setiap kali kamu mencatat mood, akuariummu terisi sedikit lebih penuh, dan warnanya
                mengikuti perasaanmu. Dari situ kamu bisa melihat pola harimu.
              </p>
              <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                <Phone className="mt-0.5 h-4 w-4 shrink-0" />
                <p>
                  <strong>{APP_NAME} bukan pengganti profesional.</strong> Jika kamu dalam keadaan darurat,
                  hubungi Layanan Sejiwa 119 ext. 8 atau psikolog dan psikiater terdekat.
                </p>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-primary-bg py-10">
              <InteractiveAquarium
                totalMoods={demoMoodColors.length * 3}
                lastMoodExpression="senang"
                moodColors={demoMoodColors}
                showHint={false}
              />
              <p className="text-sm text-ink-muted">Akuarium mood dari Diary Mood</p>
            </div>
          </div>
        </section>

        {/* KENAPA */}
        <section
          id="kenapa"
          className="relative scroll-mt-24 overflow-hidden bg-gradient-to-br from-primary via-[#3fa9db] to-secondary py-20"
        >
          <div className="pointer-events-none absolute inset-0 opacity-30 blur-3xl">
            <div className="absolute left-1/4 top-1/4 h-64 w-64 rounded-full bg-white/30" />
            <div className="absolute bottom-1/4 right-1/4 h-64 w-64 rounded-full bg-white/20" />
          </div>

          <div className="relative mx-auto max-w-6xl px-6">
            <div className="mb-14 text-center">
              <h2 className="text-4xl font-extrabold text-white sm:text-5xl">Kenapa {APP_NAME}?</h2>
              <p className="mx-auto mt-4 max-w-xl text-base text-white/90 sm:text-lg">
                Enam alasan {APP_NAME} bisa jadi teman untuk kesehatan mentalmu.
              </p>
              <div className="mx-auto mt-5 h-1 w-16 rounded-full bg-white/60" />
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {whyItems.map((item, i) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 24, scale: 0.95 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -6 }}
                  transition={{ type: "spring", damping: 18, stiffness: 120, delay: i * 0.1 }}
                  style={{ ["--glow" as string]: item.glow }}
                  className="group relative overflow-hidden rounded-2xl border border-white/40 bg-white/95 p-7 shadow-lg backdrop-blur-sm transition-shadow hover:border-white hover:shadow-[0_25px_50px_-12px_var(--glow)]"
                >
                  <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${item.from} ${item.to} opacity-0 transition-opacity duration-300 group-hover:opacity-100`} />
                  <div className={`relative mb-5 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${item.from} ${item.to} text-white shadow-md transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-110`}>
                    <item.icon className="h-7 w-7" />
                  </div>
                  <h3 className="mb-2.5 text-lg font-bold text-ink">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-ink-muted">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CARA PENGGUNAAN */}
        <section id="cara" className="relative mx-auto max-w-6xl scroll-mt-24 overflow-hidden px-6 py-20">
          <div className="pointer-events-none absolute -top-10 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/5 blur-3xl" />

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative"
          >
            <h2 className="mb-3 text-center text-3xl font-bold text-ink sm:text-4xl">Cara Penggunaan</h2>
            <p className="mx-auto mb-16 max-w-xl text-center text-ink-muted">
              Empat langkah untuk mulai memakai {APP_NAME}.
            </p>
          </motion.div>

          <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-14">
            {steps.map((s, i) => (
              <motion.li
                key={s.num}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ type: "spring", damping: 18, stiffness: 120, delay: i * 0.12 }}
                className="group relative flex flex-col items-center rounded-2xl border border-primary/10 bg-white px-5 py-8 text-center shadow-sm"
              >
                <span className="absolute left-4 top-4 text-xs font-bold text-primary/60">{s.num}</span>
                <div className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-white shadow-lg shadow-primary/30">
                  <s.icon className="h-7 w-7" />
                </div>
                <h3 className="mb-2 font-bold text-ink">{s.title}</h3>
                <p className="text-sm leading-relaxed text-ink-muted">{s.desc}</p>

                {i < steps.length - 1 && (
                  <div className="absolute -right-12 top-1/2 z-10 hidden -translate-y-1/2 lg:block" aria-hidden>
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md ring-1 ring-primary/15">
                      <ArrowRight className="h-6 w-6 text-primary" />
                    </div>
                  </div>
                )}
              </motion.li>
            ))}
          </ol>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-6 pb-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", damping: 18, stiffness: 100 }}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-[#3fa9db] to-secondary px-8 py-14 text-center text-white shadow-softLg sm:py-16"
          >
            <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

            <div className="relative mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
              <HeartPulse className="h-7 w-7 text-white" />
            </div>
            <h2 className="relative mb-2 text-3xl font-extrabold sm:text-4xl">
              Siap Mulai Menjaga Kesehatan Mentalmu?
            </h2>
            <p className="relative mb-8 text-base opacity-90 sm:text-lg">
              Daftarkan akunmu sekarang. Gratis dan mudah.
            </p>
            <Link
              href={loggedIn ? "/dashboard" : "/register"}
              className={cn(
                buttonVariants({ size: "lg" }),
                "group relative bg-white text-primary shadow-lg hover:bg-white hover:shadow-xl"
              )}
            >
              {loggedIn ? "Buka Dashboard" : "Daftar Sekarang"}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            {!loggedIn && (
              <p className="relative mt-4 text-sm opacity-90">
                Sudah punya akun?{" "}
                <Link href="/login" className="font-semibold underline underline-offset-2">
                  Masuk
                </Link>
              </p>
            )}
          </motion.div>
        </section>

        {/* TIM */}
        <section id="profil" className="relative scroll-mt-24 overflow-hidden px-6 pb-20 pt-4">
          <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[520px] max-w-full -translate-x-1/2 rounded-full bg-secondary/10 blur-3xl" />

          <div className="relative mx-auto max-w-2xl text-center">
            <h2 className="mb-3 text-3xl font-extrabold sm:text-4xl">
              <span className="text-gradient">Tim Kami</span>
            </h2>
            <p className="text-ink-muted">
              {APP_NAME} dibuat dengan sepenuh hati sebagai proyek mahasiswa Informatika.
            </p>
          </div>

          <ul className="relative mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-8 sm:grid-cols-4">
            {team.map((member, i) => (
              <motion.li
                key={member.handle}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ type: "spring", damping: 16, stiffness: 130, delay: i * 0.08 }}
                className="flex flex-col items-center text-center"
              >
                <div className={`relative mb-3 h-20 w-20 overflow-hidden rounded-full bg-gradient-to-br ${member.from} ${member.to} shadow-md ring-4 ring-white`}>
                  <Image src={member.photo} alt={member.name} fill sizes="80px" className="object-cover" />
                </div>
                <p className="text-sm font-bold text-ink">{member.name}</p>
                <p className="text-xs text-ink-muted">{member.role}</p>
                <p className="mt-0.5 text-xs text-primary">{member.handle}</p>
              </motion.li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-primary-lighter bg-white py-8 text-center text-sm text-ink-muted">
        <p>
          {APP_NAME} &copy; 2026 · Informatika Angkatan 2024
        </p>
        <p className="mt-1 text-xs">
          {APP_NAME} adalah alat bantu, bukan pengganti psikolog, psikiater, atau tenaga medis profesional.
        </p>
      </footer>
    </>
  );
}
