import { SKIP_AUTH } from "@/lib/skip-auth";
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { eq, desc } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { user, moodEntries } from "@/lib/db/schema";


// Dummy user ID untuk testing tanpa auth
const DUMMY_USER_ID = "test-user-1";

async function ensureDummyUser() {
  await db.insert(user).values({
    id: DUMMY_USER_ID,
    name: "Tester",
    email: "test@example.com",
    emailVerified: true,
  }).onConflictDoNothing({ target: user.id });
}

export async function GET() {
  let userId: string | null = null;

  if (SKIP_AUTH) {
    // Gunakan dummy user ID jika auth di-skip
    userId = DUMMY_USER_ID;
  } else {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
    }
    userId = session.user.id;
  }

  if (SKIP_AUTH) await ensureDummyUser();

  const rows = await db
    .select()
    .from(moodEntries)
    .where(eq(moodEntries.userId, userId))
    .orderBy(desc(moodEntries.createdAt))
    .limit(500);

  // Bentuk response disamakan dengan format lama (snake_case) supaya
  // frontend (src/app/dashboard/diary/page.tsx) tidak perlu diubah.
  const entries = rows.map((e) => ({
    id: e.id,
    mood_score: e.moodScore,
    stress_score: e.stressScore,
    sleep_score: e.sleepScore,
    mood_emoji: e.moodEmoji,
    created_at: e.createdAt.toISOString(),
  }));

  return NextResponse.json({ entries });
}

export async function POST(req: NextRequest) {
  let userId: string | null = null;

  if (SKIP_AUTH) {
    userId = DUMMY_USER_ID;
  } else {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
    }
    userId = session.user.id;
  }

  if (SKIP_AUTH) await ensureDummyUser();

  const { mood_score, stress_score, sleep_score, mood_emoji } = await req.json();

  if (
    typeof mood_score !== "number" ||
    typeof stress_score !== "number" ||
    typeof sleep_score !== "number" ||
    mood_score < 0 || mood_score > 10 ||
    stress_score < 0 || stress_score > 10 ||
    sleep_score < 0 || sleep_score > 10
  ) {
    return NextResponse.json({ error: "Data mood tidak valid." }, { status: 400 });
  }

  if (mood_emoji !== undefined && mood_emoji !== null && typeof mood_emoji !== "string") {
    return NextResponse.json({ error: "Emoji tidak valid." }, { status: 400 });
  }

  const [entry] = await db
    .insert(moodEntries)
    .values({
      userId,
      moodScore: mood_score,
      stressScore: stress_score,
      sleepScore: sleep_score,
      moodEmoji: mood_emoji || null,
    })
    .returning();

  return NextResponse.json({
    entry: {
      id: entry.id,
      mood_score: entry.moodScore,
      stress_score: entry.stressScore,
      sleep_score: entry.sleepScore,
      mood_emoji: entry.moodEmoji,
      created_at: entry.createdAt.toISOString(),
    },
  });
}
