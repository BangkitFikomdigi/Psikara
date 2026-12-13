// src/app/layout.tsx
import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
// @ts-expect-error Next.js handles global CSS imports at runtime.
import "./globals.css";
import { Toaster } from "sonner";
import { APP_NAME, APP_TAGLINE } from "@/lib/brand";

export const metadata: Metadata = {
  title: `${APP_NAME} - Kesehatan Mental`,
  description: APP_TAGLINE,
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="font-sans">
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}