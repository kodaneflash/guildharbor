"use server";
import { eq } from "drizzle-orm";
import { profiles, notificationPreferences } from "@/db/schema";
import { withTransaction } from "@/db/transaction";
import { transactionActor } from "@/domains/authorization";
import { requireSession, requireMember, getAccess } from "@/lib/session";
import { profilePreferencesSchema } from "@/domains/account/preferences";

export async function saveZone(value: string) {
  const session = await requireSession();
  const timezone = profilePreferencesSchema.shape.timezone.parse(value);
  await withTransaction(async (tx) => {
    await tx
      .update(profiles)
      .set({ timezone })
      .where(eq(profiles.userId, session.user.id));
  });
  return session.user.emailVerified && (await getAccess()).allowed;
}
export async function saveUpdates(messages: boolean, replies: boolean) {
  const { user } = await requireMember();
  if (typeof messages !== "boolean" || typeof replies !== "boolean")
    throw new Error("Invalid preferences.");
  await withTransaction(async (tx) => {
    await transactionActor(tx, user.id);
    for (const [eventType, email] of [
      ["message.received", messages],
      ["thread.reply", replies],
    ] as const) {
      await tx
        .insert(notificationPreferences)
        .values({ userId: user.id, eventType, email, inApp: true })
        .onConflictDoUpdate({
          target: [
            notificationPreferences.userId,
            notificationPreferences.eventType,
          ],
          set: { email },
        });
    }
  });
}
