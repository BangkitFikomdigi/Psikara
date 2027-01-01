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
    <div className="min-h-screen bg-primary-bg lg:flex">
      <Sidebar userEmail={userEmail} userName={userName} />
      {/* pb-20: ruang untuk menu bawah di ponsel dan tablet */}
      <main className="min-w-0 flex-1 px-4 pb-20 pt-4 md:px-8 lg:py-8">{children}</main>
    </div>
  );
}
