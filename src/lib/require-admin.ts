import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { adminUsers } from "@/lib/db/schema";
import { SKIP_AUTH } from "@/lib/skip-auth";

// Mengembalikan response 401/403 jika bukan admin, atau null jika boleh lanjut.
export async function requireAdmin() {
  if (SKIP_AUTH) return null;

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.userId, session.user.id))
    .limit(1);

  if (admin.length === 0) {
    return NextResponse.json({ error: "Not admin" }, { status: 403 });
  }
  return null;
}
