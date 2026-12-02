import { desc, eq } from "drizzle-orm";
import { createReadDatabase } from "@/db/client";
import { profiles, shoutboxMessages, users } from "@/db/schema";
import { memberApiAccess, privateHeaders } from "@/lib/api-access";

export async function GET(request: Request) {
  const access = await memberApiAccess(request);
  if (access instanceof Response) return access;
  const messages = await createReadDatabase().select({
    id: shoutboxMessages.id, body: shoutboxMessages.body,
    authorId: users.id, avatarUrl: profiles.avatarUrl, username: users.username, at: shoutboxMessages.createdAt,
  }).from(shoutboxMessages).innerJoin(users, eq(users.id, shoutboxMessages.authorId))
    .leftJoin(profiles, eq(profiles.userId, users.id))
    .orderBy(desc(shoutboxMessages.id)).limit(50);
  return Response.json(messages.reverse(), { headers: privateHeaders });
}
