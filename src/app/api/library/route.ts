import { NextResponse } from "next/server";
import { getCached, setCached } from "@/lib/upstash/ratelimit";
import { articles } from "@/lib/library-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const cacheKey = "library:articles";

  try {
    const cached = await getCached<typeof articles>(cacheKey);
    if (cached) return NextResponse.json({ articles: cached });
    await setCached(cacheKey, articles, 3600);
  } catch (error) {
    console.error("Redis tidak bisa diakses:", error);
  }

  return NextResponse.json({ articles });
}