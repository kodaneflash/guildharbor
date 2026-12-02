import "server-only";
import { cache } from "react";
import { and, asc, desc, eq, isNull, ne } from "drizzle-orm";
import { createReadDatabase } from "@/db/client";
import { categories, forums, threads } from "@/db/schema";

export const publicForumFilter = and(eq(categories.isVisible, true), eq(forums.isPrivate, false));

export const publicForums = cache(async () => createReadDatabase()
  .select({ forum: forums, category: categories }).from(forums)
  .innerJoin(categories, eq(categories.id, forums.categoryId))
  .where(publicForumFilter)
  .orderBy(asc(categories.position), asc(categories.id), asc(forums.position), asc(forums.id)));

function publicThreadQuery() {
  return createReadDatabase().select({
    id: threads.id, slug: threads.slug, title: threads.title, replyCount: threads.replyCount,
  }).from(threads).innerJoin(forums, eq(forums.id, threads.forumId))
    .innerJoin(categories, eq(categories.id, forums.categoryId));
}
const visibleThread = and(publicForumFilter, isNull(threads.deletedAt), ne(threads.status, "deleted"));

export const publicThread = cache(async (id: number) =>
  (await publicThreadQuery().where(and(visibleThread, eq(threads.id, id))).limit(1))[0]);

export function publicThreadList(forumId: number, page: number) {
  return publicThreadQuery().where(and(visibleThread, eq(threads.forumId, forumId)))
    .orderBy(desc(threads.isPinned), desc(threads.latestPostAt), desc(threads.id))
    .limit(31).offset((page - 1) * 30);
}
export function sitemapThreads() {
  return publicThreadQuery().where(visibleThread);
}
