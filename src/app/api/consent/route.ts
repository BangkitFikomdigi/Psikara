import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { userConsents } from "@/lib/db/schema";
import { CONSENT_VERSION } from "@/lib/consent";

export const dynamic = "force-dynamic";

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user.id ?? null;
}

export async function GET() {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [row] = await db.select().from(userConsents).where(eq(userConsents.userId, userId)).limit(1);
  return NextResponse.json({
    accepted: row?.termsVersion === CONSENT_VERSION,
    psychologistAccess: row?.psychologistAccess ?? false,
  });
}

// Persetujuan awal: wajib menyatakan usia 18+ dan menyetujui kebijakan.
// Izin akses psikolog bersifat opsional.
export async function POST(req: NextRequest) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (body?.adult !== true || body?.acceptTerms !== true) {
    return NextResponse.json({ error: "Persetujuan wajib belum lengkap." }, { status: 400 });
  }
  const psychologistAccess = body?.psychologistAccess === true;
  const now = new Date();

  await db
    .insert(userConsents)
    .values({
      userId,
      termsVersion: CONSENT_VERSION,
      termsAcceptedAt: now,
      adultConfirmedAt: now,
      psychologistAccess,
      psychologistAccessAt: psychologistAccess ? now : null,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: userConsents.userId,
      set: {
        termsVersion: CONSENT_VERSION,
        termsAcceptedAt: now,
        adultConfirmedAt: now,
        psychologistAccess,
        psychologistAccessAt: psychologistAccess ? now : null,
        updatedAt: now,
      },
    });

  return NextResponse.json({ success: true });
}

// Mengubah izin akses psikolog (dari halaman Pengaturan).
export async function PATCH(req: NextRequest) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (typeof body?.psychologistAccess !== "boolean") {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  }
  const now = new Date();
  const updated = await db
    .update(userConsents)
    .set({
      psychologistAccess: body.psychologistAccess,
      psychologistAccessAt: body.psychologistAccess ? now : null,
      updatedAt: now,
    })
    .where(eq(userConsents.userId, userId))
    .returning({ id: userConsents.id });

  if (updated.length === 0) {
    return NextResponse.json({ error: "Setujui kebijakan terlebih dahulu." }, { status: 400 });
  }
  return NextResponse.json({ success: true, psychologistAccess: body.psychologistAccess });
}
