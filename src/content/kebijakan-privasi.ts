// Teks Kebijakan Privasi dan Ketentuan Penggunaan Psikara.
// Cara merevisi:
//  1. Ubah teks di file ini (tanda **tebal** didukung).
//  2. Perbarui LAST_UPDATED.
//  3. Kalau perubahannya berarti (data baru, penyedia layanan baru, siapa yang bisa melihat data,
//     masa simpan), naikkan CONSENT_VERSION di src/lib/consent.ts supaya semua pengguna
//     diminta menyetujui ulang.
//  4. Setelah teks final dan ditinjau psikolog, hapus semua teks [PERLU DICEK ...]
//     dan ubah DRAFT menjadi false.

export const DRAFT = true;
export const LAST_UPDATED = "1 Januari 2027";

export type Block = { type: "p"; text: string } | { type: "ul"; items: string[] };
export type Section = { title: string; blocks: Block[] };

const p = (text: string): Block => ({ type: "p", text });
const ul = (...items: string[]): Block => ({ type: "ul", items });

export const privacy: Section[] = [
  {
    title: "1. Siapa kami",
    blocks: [
      p(
        "Psikara adalah aplikasi web pendamping kesehatan mental yang dikembangkan oleh tim mahasiswa Informatika Universitas Muhammadiyah Semarang bekerja sama dengan **RSJD dr. Amino Gondohutomo**. Aplikasi ini dikelola oleh **psikolog dari rumah sakit tersebut** dan tim pengembang. Pertanyaan tentang data pribadi dapat dikirim ke **psikarateam@gmail.com**."
      ),
    ],
  },
  {
    title: "2. Data yang kami kumpulkan",
    blocks: [
      ul(
        "**Akun:** nama dan alamat email. Jika masuk dengan Google, kami menerima nama, alamat email, dan foto profil dari akun Google kamu.",
        "**Diary mood:** skor suasana hati, stres, dan tidur, serta emoji suasana hati, beserta waktu pencatatan.",
        "**Jurnal:** judul, isi tulisan, dan skor suasana hati yang kamu tulis sendiri.",
        "**Tes screening:** jenis tes, skor total, dan tingkat hasilnya. Jawaban per pertanyaan tidak kami simpan.",
        "**Percakapan dengan asisten AI:** pesan yang kamu kirim dan balasan asisten.",
        "**Data teknis:** alamat IP dan jenis peramban pada sesi masuk, serta cookie sesi agar kamu tetap masuk.",
        "**Catatan persetujuan:** waktu dan versi kebijakan yang kamu setujui, serta pilihanmu soal akses psikolog."
      ),
    ],
  },
  {
    title: "3. Untuk apa data dipakai",
    blocks: [
      ul(
        "Menjalankan fitur Psikara (diary, jurnal, screening, asisten AI, perpustakaan).",
        "Menampilkan riwayat dan ringkasan milikmu sendiri.",
        "Mengamankan akun dan mencegah penyalahgunaan, termasuk pembatasan jumlah pesan.",
        "Pendampingan oleh psikolog pengelola sesuai bagian 5."
      ),
      p("Kami tidak menjual datamu dan tidak memakainya untuk iklan."),
    ],
  },
  {
    title: "4. Siapa yang memproses data",
    blocks: [
      p("Demi menjalankan aplikasi, data diproses oleh penyedia layanan berikut:"),
      ul(
        "**Neon** untuk basis data (server di Singapura).",
        "**Vercel** untuk hosting aplikasi **[PERLU DICEK jika berpindah ke hosting kampus]**.",
        "**Upstash** untuk pembatasan jumlah pesan dan penyimpanan sementara daftar bacaan.",
        "**Gmail** untuk mengirim tautan masuk. Saat kamu meminta tautan masuk, alamat email dan tautan autentikasi sekali pakai diproses Google untuk pengiriman.",
        "**Google** untuk fitur masuk dengan Google, **Gmail** untuk mengirim tautan masuk (alamat email dan tautan autentikasi sekali pakai diproses untuk pengiriman), dan **Google Gemini** untuk menjawab pesan di asisten AI. **Isi pesan yang kamu kirim ke asisten AI dikirim ke Google.** **[PERLU DICEK: pada paket gratis, Google kemungkinan dapat memakai isi pesan untuk meningkatkan produknya. Pastikan ketentuan terbarunya sebelum publikasi.]** Karena itu, jangan menulis data yang sangat pribadi, seperti nomor identitas, alamat lengkap, atau nama orang lain, di chat."
      ),
    ],
  },
  {
    title: "5. Siapa yang dapat melihat datamu",
    blocks: [
      ul(
        "**Kamu** dapat melihat datamu sendiri.",
        "**Psikolog pengelola** dapat melihat data diary mood, jurnal, dan hasil tes screening **dengan nama dan email**, dengan persetujuanmu **yang diberikan secara terpisah, boleh kamu tolak, dan dapat kamu cabut kapan saja** di Pengaturan. Isi percakapan dengan asisten AI tidak ditampilkan di panel pengelola. Psikolog terikat kode etik profesinya.",
        "**Tim pengembang** secara teknis memiliki akses ke basis data untuk menjaga dan memperbaiki aplikasi. Kami hanya mengaksesnya jika diperlukan dan tidak membaca isi pribadi tanpa alasan teknis atau keamanan.",
        "Kami dapat membuka data jika diwajibkan oleh hukum."
      ),
    ],
  },
  {
    title: "6. Usia pengguna",
    blocks: [
      p(
        "Psikara hanya untuk pengguna berusia **18 tahun ke atas**. Dengan mendaftar, kamu menyatakan bahwa usiamu sudah 18 tahun atau lebih. Jika kami mengetahui ada pengguna di bawah 18 tahun, akunnya dapat dihapus."
      ),
    ],
  },
  {
    title: "7. Berapa lama data disimpan",
    blocks: [
      p(
        "Data disimpan selama akunmu aktif. Data dihapus **90 hari** setelah akunmu tidak aktif, atau setelah proyek berakhir. Jika layanan dihentikan, kami akan memberi tahu pengguna terlebih dahulu."
      ),
    ],
  },
  {
    title: "8. Hakmu",
    blocks: [
      p(
        "Sesuai Undang-Undang Pelindungan Data Pribadi (UU No. 27 Tahun 2022), kamu dapat meminta untuk melihat, memperbaiki, atau menghapus datamu, serta menarik persetujuan. Kirim permintaan ke **psikarateam@gmail.com** dari email yang terdaftar. Kami akan menanggapi dalam **3 (tiga)** hari. Saat ini penghapusan dilakukan secara manual oleh tim."
      ),
    ],
  },
  {
    title: "9. Keamanan",
    blocks: [
      p(
        "Komunikasi dengan Psikara memakai HTTPS. Akses ke data dibatasi per akun, dan panel pengelola hanya untuk akun yang ditunjuk. Tidak ada sistem yang sepenuhnya bebas risiko. Jika terjadi kebocoran data yang berdampak padamu, kami akan memberi tahu kamu dan pihak berwenang sesuai ketentuan yang berlaku."
      ),
    ],
  },
  {
    title: "10. Perubahan kebijakan",
    blocks: [
      p(
        "Jika kebijakan ini berubah secara berarti, kami akan memberi tahu pengguna di aplikasi sebelum perubahan berlaku."
      ),
    ],
  },
];

export const terms: Section[] = [
  {
    title: "1. Psikara bukan layanan medis",
    blocks: [
      p(
        "Psikara adalah alat pendamping dan edukasi. Aplikasi ini **bukan pengganti psikolog atau psikiater**, bukan alat diagnosis, dan bukan layanan darurat. Hasil tes screening hanyalah gambaran awal dan bisa menjadi bahan pembicaraan dengan tenaga profesional."
      ),
    ],
  },
  {
    title: "2. Asisten AI",
    blocks: [
      p(
        "Asisten AI memberi respons otomatis yang bisa keliru atau kurang tepat. Jangan mengandalkannya untuk keputusan kesehatan atau keselamatan. Asisten AI tidak dapat memantau keadaanmu setiap saat."
      ),
    ],
  },
  {
    title: "3. Jika kamu sedang dalam krisis",
    blocks: [
      p(
        "Jika kamu berpikir untuk menyakiti diri sendiri atau orang lain, atau merasa dalam bahaya, segera hubungi layanan darurat atau orang terdekat yang kamu percaya. Di Indonesia kamu dapat menghubungi **Layanan Sejiwa 119 ext. 8** atau datang ke fasilitas kesehatan jiwa terdekat. Jangan menunggu balasan dari aplikasi ini."
      ),
    ],
  },
  {
    title: "4. Akunmu",
    blocks: [
      p(
        "Kamu bertanggung jawab menjaga kerahasiaan akunmu dan memberi data yang benar. Pengguna harus berusia 18 tahun atau lebih. Satu orang satu akun. Beri tahu kami jika akunmu dipakai orang lain tanpa izin."
      ),
    ],
  },
  {
    title: "5. Hal yang tidak boleh dilakukan",
    blocks: [
      ul(
        "Menyalahgunakan Psikara untuk melecehkan, mengancam, atau merugikan orang lain.",
        "Mencoba mengakses data pengguna lain atau merusak sistem.",
        "Memasukkan data pribadi orang lain tanpa izin.",
        "Memakai aplikasi untuk tujuan melanggar hukum."
      ),
      p("Akun yang melanggar dapat dibatasi atau dihapus."),
    ],
  },
  {
    title: "6. Sifat layanan",
    blocks: [
      p(
        "Psikara adalah proyek kolaborasi akademik dan layanan pendampingan yang masih dikembangkan. Layanan dapat berubah, terhenti sementara, atau diakhiri, dan kami berusaha memberi pemberitahuan lebih dulu. Kami berusaha menjaga aplikasi tetap berjalan, tetapi tidak menjamin tersedia tanpa gangguan."
      ),
    ],
  },
  {
    title: "7. Batas tanggung jawab",
    blocks: [
      p(
        "Sejauh diizinkan hukum, tim tidak bertanggung jawab atas keputusan yang kamu ambil berdasarkan isi aplikasi, hasil screening, atau jawaban asisten AI. Ketentuan ini tidak mengurangi hak yang tidak dapat dikesampingkan menurut hukum."
      ),
    ],
  },
  {
    title: "8. Hukum yang berlaku",
    blocks: [p("Ketentuan ini tunduk pada hukum Republik Indonesia.")],
  },
  {
    title: "9. Kontak",
    blocks: [p("Pertanyaan tentang kebijakan dan ketentuan ini: **psikarateam@gmail.com**.")],
  },
];
