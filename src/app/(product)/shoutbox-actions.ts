"use server";

import { createReadDatabase } from "@/db/client";
import { shoutboxMessages } from "@/db/schema";
import { enforceRateLimit } from "@/lib/rate-limit";
import { requireMember } from "@/lib/session";

export async function sendShout(body: string) {
  const { user } = await requireMember();
  const message = typeof body === "string" ? body.trim() : "";
  if (!message || message.length > 500) return { error: "Enter 1–500 characters." };
  try {
    await enforceRateLimit("shoutbox", user.id);
  } catch (error) {
    if (error instanceof Error && error.message === "RATE_LIMITED") return { error: "Too many messages. Try again in a minute." };
    throw error;
  }
  await createReadDatabase().insert(shoutboxMessages).values({ authorId: user.id, body: message });
  return { error: null };
}
