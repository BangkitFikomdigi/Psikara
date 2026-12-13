export type Article = {
  id: string;
  title: string;
  author: string;
  category: string;
  excerpt: string;
  language: "Inggris" | "Indonesia";
  // Isi dengan alamat halaman resmi (penerbit / DOI) kalau sudah dipastikan.
  // Kalau kosong, tombol membuka pencarian Google untuk judul dan penulisnya.
  url?: string;
};

export function articleLink(a: Article) {
  return (
    a.url ??
    `https://www.google.com/search?q=${encodeURIComponent(`${a.title} ${a.author}`)}`
  );
}

const make = (
  id: string,
  title: string,
  author: string,
  category: string
): Article => ({
  id,
  title,
  author,
  category,
  language: "Inggris",
  excerpt: `Panduan berbahasa Inggris oleh ${author}.`,
});

export const articles: Article[] = [
  make("adhd-01", "Attention Deficit Hyperactivity Disorder Diagnosis and Treatment in Children and Adolescents", "Agency for Healthcare Research and Quality", "ADHD Anak & Remaja"),
  make("adhd-02", "ADHD in Adults: Good Practice Guidelines", "Royal College of Psychiatrists in Scotland", "ADHD Dewasa"),
  make("adhd-03", "ADHD in Adults: A Guide for Successfully Living with ADHD", "ADHD Foundation", "ADHD Dewasa"),
  make("adhd-04", "Hyperactivity and Inattention (ADHD)", "Russell Schachar", "ADHD Umum"),
  make("adhd-05", "ADHD for Children", "ADHD Foundation", "ADHD Anak & Remaja"),
  make("adhd-06", "Parent Resource Guide for ADHD", "Companion Benefit Alternatives", "ADHD Orang Tua & Guru"),
  make("adhd-07", "Teaching Children with Attention Deficit Hyperactivity Disorder", "Education Resources Information Center", "ADHD Orang Tua & Guru"),
  make("adhd-08", "A Teenager's Guide to ADHD", "ADHD Foundation", "ADHD Anak & Remaja"),
  make("adhd-09", "Attention Deficit Hyperactivity Disorder", "National Institute of Mental Health", "ADHD Umum"),
  make("adhd-10", "ADHD: A Guide for Parents", "Kaiser Permanente", "ADHD Orang Tua & Guru"),
  make("adhd-11", "Understanding ADHD in Children & Adults", "First Psychology Scotland", "ADHD Umum"),
  make("adhd-12", "A Guide to Living with Adult ADHD", "Alinda Gillott", "ADHD Dewasa"),
  make("adhd-13", "Attention Deficit Hyperactivity Disorder: A Practical Guide", "Tris Pharma", "ADHD Umum"),
  make("adhd-14", "ADHD Explanation 1-5", "Poulton ADHD", "ADHD Umum"),
  make("adhd-15", "Self Help Resource Pack for People with Attention Deficit Hyperactivity Disorder", "NHS Lothian", "ADHD Umum"),
];
