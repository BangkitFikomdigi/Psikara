import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { moodEntries, user, userConsents } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const rows = await db
      .select({
        id: moodEntries.id,
        user_id: moodEntries.userId,
        name: user.name,
        email: user.email,
        mood_score: moodEntries.moodScore,
        stress_score: moodEntries.stressScore,
        sleep_score: moodEntries.sleepScore,
        mood_emoji: moodEntries.moodEmoji,
        created_at: moodEntries.createdAt,
      })
      .from(moodEntries)
      .innerJoin(user, eq(user.id, moodEntries.userId))
      .innerJoin(userConsents, eq(userConsents.userId, moodEntries.userId))
      .where(eq(userConsents.psychologistAccess, true))
      .orderBy(desc(moodEntries.createdAt))
      .limit(500);
    return NextResponse.json({ entries: rows });
  } catch (error) {
    console.error("Admin entries error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
