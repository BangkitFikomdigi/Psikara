import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { userConsents } from "@/lib/db/schema";

// Naikkan nilai ini setiap Kebijakan Privasi atau Ketentuan berubah secara berarti,
// supaya semua pengguna diminta menyetujui ulang.
export const CONSENT_VERSION = "v2";

export async function hasConsent(userId: string) {
  const [row] = await db
    .select({ version: userConsents.termsVersion })
    .from(userConsents)
    .where(eq(userConsents.userId, userId))
    .limit(1);
  return row?.version === CONSENT_VERSION;
}
