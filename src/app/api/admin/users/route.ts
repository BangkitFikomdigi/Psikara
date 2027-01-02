import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { user, userConsents } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

// Hanya pengguna yang mengizinkan akses psikolog.
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const users = await db
      .select({ id: user.id, name: user.name, email: user.email, createdAt: user.createdAt })
      .from(user)
      .innerJoin(userConsents, eq(userConsents.userId, user.id))
      .where(eq(userConsents.psychologistAccess, true))
      .orderBy(desc(user.createdAt));
    return NextResponse.json({ users });
  } catch (error) {
    console.error("Admin users error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
