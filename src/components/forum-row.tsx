import Image from "next/image";
import Link from "next/link";

import { UserAvatar } from "@/components/user-avatar";
import type { ForumSummary } from "@/lib/domain-types";

const icons: Record<string, string> = {
  MessagesSquare: "discussion", BriefcaseBusiness: "business", Globe2: "news",
  LifeBuoy: "help", Megaphone: "announcement", PackageOpen: "package",
};

export function ForumRow({ forum }: { forum: ForumSummary }) {
  const latest = forum.latest;
  return (
    <article className="directory-row">
      <Image width={32} height={32} alt="" src={`/forum-icons/${icons[forum.icon] ?? "discussion"}.svg`} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <Link className="directory-title" href={`/forums/${forum.slug}`}>{forum.name}</Link>
          <span className="directory-count">{forum.threadCount.toLocaleString()} {forum.threadCount === 1 ? "thread" : "threads"} · {forum.postCount.toLocaleString()} {forum.postCount === 1 ? "post" : "posts"}</span>
        </div>
        {forum.description && <p className="mt-0.5">{forum.description}</p>}
        {!!forum.subforums?.length && <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
          {forum.subforums.map(child => <Link key={child.slug} className="underline decoration-[#776d6880] underline-offset-4 hover:text-white" href={`/forums/${child.slug}`}>{child.name}</Link>)}
        </div>}
        {latest && <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          {latest.posterId && <UserAvatar userId={latest.posterId} src={latest.avatar ?? undefined} className="size-5 rounded-md text-[10px]" />}
          <Link className="min-w-0 truncate text-[#d4cfca] hover:underline" href={latest.href}>{latest.title}</Link>
          <span className="text-[#776d68]">{latest.poster && <><Link className="hover:underline" href={`/${latest.poster}`}>{latest.poster}</Link>, </>}{latest.at}</span>
        </div>}
      </div>
    </article>
  );
}
