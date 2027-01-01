import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { screeningResults, user, userConsents } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const rows = await db
      .select({
        id: screeningResults.id,
        name: user.name,
        email: user.email,
        test_id: screeningResults.testId,
        total_score: screeningResults.totalScore,
        severity: screeningResults.severity,
        created_at: screeningResults.createdAt,
      })
      .from(screeningResults)
      .innerJoin(user, eq(user.id, screeningResults.userId))
      .innerJoin(userConsents, eq(userConsents.userId, screeningResults.userId))
      .where(eq(userConsents.psychologistAccess, true))
      .orderBy(desc(screeningResults.createdAt))
      .limit(500);
    return NextResponse.json({ results: rows });
  } catch (error) {
    console.error("Admin screening error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
