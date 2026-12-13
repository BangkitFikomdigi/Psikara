import { SKIP_AUTH } from "@/lib/skip-auth";
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { eq, desc } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { screeningResults } from "@/lib/db/schema";
import { tests, scoreResult } from "@/lib/screening-data";

const DUMMY_USER_ID = "test-user-1";

export async function GET() {
  let userId: string | null = null;

  if (SKIP_AUTH) {
    userId = DUMMY_USER_ID;
  } else {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    userId = session.user.id;
  }

  const rows = await db
    .select()
    .from(screeningResults)
    .where(eq(screeningResults.userId, userId))
    .orderBy(desc(screeningResults.createdAt))
    .limit(10);

  const results = rows.map((r) => ({
    id: r.id,
    test_id: r.testId,
    total_score: r.totalScore,
    severity: r.severity,
    created_at: r.createdAt.toISOString(),
  }));

  return NextResponse.json({ results });
}

export async function POST(req: NextRequest) {
  let userId: string | null = null;

  if (SKIP_AUTH) {
    userId = DUMMY_USER_ID;
  } else {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    userId = session.user.id;
  }

  // Skor dan tingkat keparahan dihitung ulang di server dari jawaban,
  // supaya tidak bisa dimanipulasi dari browser.
  const body = await req.json().catch(() => null);
  const testId = body?.test_id;
  const answers = body?.answers;

  if (testId !== "phq9" && testId !== "gad7") {
    return NextResponse.json({ error: "Jenis tes tidak valid." }, { status: 400 });
  }
  const id: "phq9" | "gad7" = testId;
  const validAnswers =
    Array.isArray(answers) &&
    answers.length === tests[id].questions.length &&
    answers.every((a) => Number.isInteger(a) && a >= 0 && a <= 3);
  if (!validAnswers) {
    return NextResponse.json({ error: "Jawaban tidak valid." }, { status: 400 });
  }

  const totalScore = (answers as number[]).reduce((sum, a) => sum + a, 0);
  const severity = scoreResult(id, totalScore).label;

  const [result] = await db
    .insert(screeningResults)
    .values({ userId, testId: id, totalScore, severity })
    .returning();

  return NextResponse.json({
    result: {
      id: result.id,
      test_id: result.testId,
      total_score: result.totalScore,
      severity: result.severity,
      created_at: result.createdAt.toISOString(),
    },
  });
}
