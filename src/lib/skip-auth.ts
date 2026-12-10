// Bypass login HANYA untuk development lokal. Di Vercel (production maupun
// preview) NODE_ENV selalu "production", jadi bypass tidak bisa aktif.
export const SKIP_AUTH =
  process.env.NODE_ENV !== "production" &&
  process.env.NEXT_PUBLIC_SKIP_AUTH === "true";
