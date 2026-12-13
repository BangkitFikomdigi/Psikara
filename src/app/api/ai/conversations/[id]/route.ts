import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { SKIP_AUTH } from "@/lib/skip-auth";
import { and, eq } from "drizzle-orm";
import { aiConversations } from "@/lib/db/schema";

async function getUserId() {
  if (SKIP_AUTH) return "test-user-1";
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user.id ?? null;
}

// Pesan di dalamnya ikut terhapus (onDelete: cascade).
export async function DELETE(_req: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const deleted = await db
    .delete(aiConversations)
    .where(and(eq(aiConversations.id, params.id), eq(aiConversations.userId, userId)))
    .returning();

  if (deleted.length === 0) {
    return NextResponse.json({ error: "Percakapan tidak ditemukan." }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
