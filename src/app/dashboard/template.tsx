import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { hasConsent } from "@/lib/consent";

// Gerbang persetujuan untuk semua halaman /dashboard.
// Dipisah dari layout.tsx supaya perubahan tampilan dashboard tidak bentrok dengan kode ini.
export default async function DashboardTemplate({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session && !(await hasConsent(session.user.id))) {
    redirect("/persetujuan");
  }
  return <>{children}</>;
}
