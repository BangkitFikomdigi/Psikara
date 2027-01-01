import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { magicLink } from "better-auth/plugins";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";
import { sendLoginMagicLink } from "@/lib/email";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    // Local dev: langsung bisa login setelah daftar, tanpa verifikasi email.
    // Kalau nanti deploy production, pertimbangkan aktifkan email verification.
    autoSignIn: true,
  },
  // Login dengan Google aktif kalau GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET terisi.
  socialProviders:
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {},
  account: {
    // Akun email yang sama otomatis tersambung ke akun Google (email Google sudah terverifikasi).
    accountLinking: { enabled: true, trustedProviders: ["google"] },
  },
  plugins: [
    magicLink({
      expiresIn: 60 * 5,
      disableSignUp: false,
      storeToken: "hashed",
      rateLimit: { window: 60, max: 3 },
      sendMagicLink: async ({ email, url }) => {
        await sendLoginMagicLink(email, url);
      },
    }),
  ],
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 hari
    updateAge: 60 * 60 * 24, // refresh token tiap 1 hari dipakai
  },
});
