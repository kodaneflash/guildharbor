import { cache } from "react";
import { viewerTimezone } from "@/lib/viewer-timezone";

import "server-only";
import { and, desc, eq, inArray, isNull } from "drizzle-orm";
import { createReadDatabase } from "@/db/client";
import { findPublicProfile } from "@/db/queries/profile-queries";
import { availableForums } from "@/db/queries/community";
import {
  groups,
  userGroups,
  badges,
  userBadges,
  threads,
} from "@/db/schema";
import { getAccess } from "@/lib/session";
import type { ProfileSummary } from "@/lib/domain-types";
export const resolvePublicProfile = cache(async (
  username: string,
): Promise<ProfileSummary | null> => {
  const access = await getAccess();
  const database = createReadDatabase();
  const forumIds = access.allowed ? (await availableForums()).map(({ forum }) => forum.id) : [];
  const profile = await findPublicProfile(database, username, forumIds);
  if (!profile) return null;
  const [groupRows, badgeRows, activity] = await Promise.all([
    database
      .select({ name: groups.name, description: groups.description })
      .from(userGroups)
      .innerJoin(groups, eq(groups.id, userGroups.groupId))
      .where(eq(userGroups.userId, profile.userId)),
    database
      .select({ name: badges.name })
      .from(userBadges)
      .innerJoin(badges, eq(badges.id, userBadges.badgeId))
      .where(and(eq(userBadges.userId, profile.userId), isNull(userBadges.revokedAt))),
    forumIds.length
      ? database
          .select({
            id: threads.id,
            title: threads.title,
            slug: threads.slug,
            createdAt: threads.createdAt,
          })
          .from(threads)
          .where(
            and(
              eq(threads.creatorId, profile.userId),
              inArray(threads.forumId, forumIds),
              isNull(threads.deletedAt),
            ),
          )
          .orderBy(desc(threads.id))
          .limit(5)
      : [],
  ]);
  const handle = profile.username;
  if (!handle) return null;
  const timeZone = access.allowed ? await viewerTimezone() : "UTC";
  return {
    username: handle,
    emailVerified: profile.emailVerified,
    displayName: profile.displayName || handle,
    tagline: "Community member",
    avatarUrl: profile.avatarUrl ?? undefined,
    joined: profile.joinedAt.toLocaleDateString("en-US", { timeZone }),
    lastSeen:
      profile.lastSeenAt ? new Date(profile.lastSeenAt).toLocaleString("en-US", { timeZone }) : "Not shared",
    uid: profile.userId,
    telegram: profile.telegramHandle ?? undefined,
    discord: profile.discordHandle ?? undefined,
    reputation: profile.reputation,
    vouches: {
      positive: profile.vouchPositive,
      neutral: profile.vouchNeutral,
      negative: profile.vouchNegative,
    },
    threads: profile.threadCount,
    posts: profile.postCount,
    years: Math.floor((Date.now() - profile.joinedAt.getTime()) / 31557600000),
    badges: badgeRows.map((badge) => ({
      label: badge.name,
      icon: "BadgeCheck",
      tone: "cyan",
    })),
    groups: groupRows.map((group) => ({
      name: group.name,
      subtitle: group.description,
      tone: "cyan",
    })),
    activity: activity.map((thread) => ({
      title: thread.title,
      detail: thread.createdAt.toLocaleDateString("en-US", { timeZone }),
      href: `/threads/${thread.id}/${thread.slug}`,
    })),
    about: access.allowed ? profile.bio : "",
    signature: access.allowed ? profile.signature : null,
  };
});
