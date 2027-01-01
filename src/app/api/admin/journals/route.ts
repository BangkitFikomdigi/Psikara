import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { journals, moodJournals, user, userConsents } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const diary = await db
      .select({
        id: moodJournals.id,
        name: user.name,
        email: user.email,
        content: moodJournals.content,
        created_at: moodJournals.createdAt,
      })
      .from(moodJournals)
      .innerJoin(user, eq(user.id, moodJournals.userId))
      .innerJoin(userConsents, eq(userConsents.userId, moodJournals.userId))
      .where(eq(userConsents.psychologistAccess, true))
      .orderBy(desc(moodJournals.createdAt))
      .limit(200);

    const free = await db
      .select({
        id: journals.id,
        name: user.name,
        email: user.email,
        title: journals.title,
        content: journals.content,
        created_at: journals.createdAt,
      })
      .from(journals)
      .innerJoin(user, eq(user.id, journals.userId))
      .innerJoin(userConsents, eq(userConsents.userId, journals.userId))
      .where(eq(userConsents.psychologistAccess, true))
      .orderBy(desc(journals.createdAt))
      .limit(200);

    const items = [
      ...diary.map((d) => ({ ...d, title: null as string | null, source: "Diary mood" })),
      ...free.map((j) => ({ ...j, source: "Jurnal" })),
    ].sort((a, b) => b.created_at.getTime() - a.created_at.getTime());

    return NextResponse.json({ journals: items });
  } catch (error) {
    console.error("Admin journals error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
