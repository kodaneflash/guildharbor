import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { createReadDatabase } from "@/db/client";
import { profiles, notificationPreferences } from "@/db/schema";
import { getSession } from "@/lib/session";
import { safeReturnPath } from "@/lib/return-path";
import { env } from "@/lib/env";
import { Welcome } from "@/components/outlaw/welcome";

export default async function WelcomePage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string; login?: string }>;
}) {
  const params = await searchParams;
  const destination = safeReturnPath(params.returnTo);
  const session = await getSession();
  if (!session) redirect("/sign-in?returnTo=" + encodeURIComponent(destination));
  const db = createReadDatabase();
  const [profile] = await db
    .select({ timezone: profiles.timezone })
    .from(profiles)
    .where(eq(profiles.userId, session.user.id));
  const prefs = await db
    .select()
    .from(notificationPreferences)
    .where(eq(notificationPreferences.userId, session.user.id));
  return (
    <Welcome
      loginOnly={Boolean(session.user.username) && (params.login === "1" || !session.user.emailVerified)}
      username={session.user.username || ""}
      timezone={profile?.timezone || "UTC"}
      destination={destination}
      telegram={Boolean(
        env.TELEGRAM_NOTIFICATIONS_ENABLED &&
        env.TELEGRAM_BOT_TOKEN &&
        env.TELEGRAM_BOT_USERNAME &&
        env.TELEGRAM_BRIDGE_SECRET,
      )}
      messages={prefs.some(
        (p) => p.eventType === "message.received" && p.email,
      )}
      replies={prefs.some((p) => p.eventType === "thread.reply" && p.email)}
    />
  );
}
