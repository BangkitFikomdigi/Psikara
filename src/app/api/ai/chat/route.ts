import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { and, desc, eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { aiConversations, aiMessages, user } from "@/lib/db/schema";
import { aiRateLimiter } from "@/lib/upstash/ratelimit";
import { generateAiReply } from "@/lib/ai/gemini";
import { SKIP_AUTH } from "@/lib/skip-auth";

const DUMMY_USER_ID = "test-user-1";
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  let userId: string;

  if (SKIP_AUTH) {
    userId = DUMMY_USER_ID;
    await db
      .insert(user)
      .values({ id: userId, name: "Tester", email: "test@example.com", emailVerified: true })
      .onConflictDoNothing({ target: user.id });
  } else {
    const session = await auth.api.getSession({ headers: headers() });
    if (!session) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
    }
    userId = session.user.id;
  }

  // Rate limit — 15 pesan/menit. Kalau Redis mati, chat tetap jalan.
  try {
    const limit = await aiRateLimiter.limit(userId);
    if (!limit.success) {
      return NextResponse.json(
        { error: "Terlalu banyak pesan. Coba lagi sebentar lagi ya 🙏" },
        { status: 429 }
      );
    }
  } catch (error) {
    console.error("Rate limit tidak bisa dicek:", error);
  }

  try {
    const body = await req.json();
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!message || message.length > 4000) {
      return NextResponse.json({ error: "Pesan kosong atau terlalu panjang." }, { status: 400 });
    }

    let conversationId: string | null = body.conversationId ?? null;
    let previous: { role: "user" | "model"; text: string }[] = [];

    if (conversationId) {
      const [owned] = await db
        .select({ id: aiConversations.id })
        .from(aiConversations)
        .where(and(eq(aiConversations.id, conversationId), eq(aiConversations.userId, userId)));
      if (!owned) {
        return NextResponse.json({ error: "Percakapan tidak ditemukan." }, { status: 404 });
      }

      // Riwayat diambil dari database, 20 pesan terakhir saja.
      const rows = await db
        .select({ role: aiMessages.role, text: aiMessages.content })
        .from(aiMessages)
        .where(eq(aiMessages.conversationId, conversationId))
        .orderBy(desc(aiMessages.createdAt))
        .limit(20);
      previous = rows.reverse();
    }

    const sentAt = new Date();
    const reply = await generateAiReply([...previous, { role: "user", text: message }]);

    // Percakapan baru dibuat setelah AI berhasil membalas.
    if (!conversationId) {
      const [created] = await db
        .insert(aiConversations)
        .values({ userId, title: message.slice(0, 40) })
        .returning();
      conversationId = created.id;
    } else {
      await db
        .update(aiConversations)
        .set({ updatedAt: new Date() })
        .where(eq(aiConversations.id, conversationId));
    }

    await db.insert(aiMessages).values([
      { userId, conversationId, role: "user", content: message, createdAt: sentAt },
      { userId, conversationId, role: "model", content: reply, createdAt: new Date() },
    ]);

    return NextResponse.json({ reply, conversationId });
  } catch (err) {
    console.error("AI chat error:", err);
    return NextResponse.json(
      { error: "AI sedang tidak bisa merespons. Coba lagi nanti." },
      { status: 500 }
    );
  }
}
