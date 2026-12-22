import { SKIP_AUTH } from "@/lib/skip-auth";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { Sidebar } from "@/components/dashboard/sidebar";

const DUMMY_USER = { email: "test@example.com", name: "Tester" };

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let userEmail = DUMMY_USER.email;
  let userName = DUMMY_USER.name;

  if (!SKIP_AUTH) {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) redirect("/login");
    userEmail = session.user.email ?? "";
    userName = session.user.name ?? "";
  }

  return (
    <div className="flex min-h-screen flex-col bg-primary-bg md:flex-row">
      <Sidebar userEmail={userEmail} userName={userName} />
      {/* pt-16: ruang untuk tombol menu yang menempel di pojok kiri atas, supaya judul tidak tertutup */}
      <main className="flex-1 overflow-y-auto px-4 pb-4 pt-16 md:px-8 md:pb-8">{children}</main>
    </div>
  );
}
