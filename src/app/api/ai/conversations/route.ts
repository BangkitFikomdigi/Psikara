import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { SKIP_AUTH } from "@/lib/skip-auth";
import { asc, desc, eq } from "drizzle-orm";
import { aiConversations, aiMessages } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

async function getUserId() {
  if (SKIP_AUTH) return "test-user-1";
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user.id ?? null;
}

export async function GET() {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const chats = await db
    .select()
    .from(aiConversations)
    .where(eq(aiConversations.userId, userId))
    .orderBy(desc(aiConversations.updatedAt));

  const rows = await db
    .select()
    .from(aiMessages)
    .where(eq(aiMessages.userId, userId))
    .orderBy(asc(aiMessages.createdAt));

  const conversations = chats.map((c) => ({
    id: c.id,
    title: c.title,
    messages: rows
      .filter((m) => m.conversationId === c.id)
      .map((m) => ({ role: m.role, text: m.content })),
  }));

  return NextResponse.json({ conversations });
}
