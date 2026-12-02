import type { MetadataRoute } from "next";
import { and, eq, inArray } from "drizzle-orm";
import { metadataBase } from "@/lib/site-metadata";
import { publicForums, sitemapThreads } from "@/db/queries/public-forums";
import { createReadDatabase } from "@/db/client";
import { profiles, users } from "@/db/schema";
import { isProfilePath } from "@/lib/profile-path";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [forums, threads, members] = await Promise.all([
    publicForums(), sitemapThreads(), createReadDatabase().select({ name: users.username }).from(users)
      .innerJoin(profiles, eq(profiles.userId, users.id))
      .where(and(inArray(users.accountStatus, ["active", "pending_email"]), inArray(users.membershipStatus, ["pending", "approved"]))),
  ]);
  const paths = ["/forums", "/sign-in", ...forums.map(({forum}) => `/forums/${forum.slug}`),
    ...threads.map(thread => `/threads/${thread.id}/${thread.slug}`),
    ...members.flatMap(({name}) => name && isProfilePath(`/${name}`) && !/^(robots\.txt|sitemap\.xml|favicon\.ico|.*\.(svg|png|jpg|jpeg|gif|webp|woff2?))$/i.test(name) ? [`/${name}`] : []),
  ];
  return paths.map(path => ({ url: new URL(path, metadataBase).href }));
}
