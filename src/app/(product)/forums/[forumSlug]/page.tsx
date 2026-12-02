import { canAccessForum } from "@/lib/session";
import Link from "next/link";
import { notFound } from "next/navigation";
import { publicForums, publicThreadList } from "@/db/queries/public-forums";
import { ThreadRow } from "@/components/thread-row";
import {
  findForum,
  communityThreads,
  pageNumber,
} from "@/db/queries/community";
import { getAccess } from "@/lib/session";
import { pageMetadata } from "@/lib/site-metadata";

type Props = {
  params: Promise<{ forumSlug: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
};

async function forumForViewer(slug: string) {
  return (await getAccess()).allowed ? findForum(slug) : (await publicForums()).find(row => row.forum.slug === slug)?.forum;
}

export async function generateMetadata({ params, searchParams }: Props) {
  const forum = await forumForViewer((await params).forumSlug);
  if (!forum) notFound();
  const { page, q } = await searchParams;
  return { ...pageMetadata(forum.title, `/forums/${forum.slug}`, pageNumber(page), forum.description), robots: { index: !forum.isPrivate && !q, follow: !forum.isPrivate } };
}

export default async function ForumPage({ params, searchParams }: Props) {
  const { forumSlug } = await params;
  const { q, page: rawPage } = await searchParams;
  const forum = await forumForViewer(forumSlug);
  if (!forum) notFound();
  const page = pageNumber(rawPage);
  if (!(await getAccess()).allowed) {
    const rows = await publicThreadList(forum.id, page);
    if (page > 1 && !rows.length) notFound();
    return <div className="site-container space-y-5 py-8"><h1 className="text-display-sm">{forum.title}</h1><p>{forum.description}</p>
      {rows.slice(0, 30).map(row => <Link className="surface block p-4" key={row.id} href={`/threads/${row.id}/${row.slug}`}>{row.title}</Link>)}
      <nav aria-label="Pagination" className="flex gap-3">{page > 1 && <Link href={`?page=${page - 1}`}>Previous</Link>}{rows.length > 30 && <Link href={`?page=${page + 1}`}>Next</Link>}</nav>
    </div>;
  }
  const threads = await communityThreads({ forumId: forum.id, query: q, page });
  return (
    <div className="site-container space-y-6 py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-display-sm">{forum.title}</h1>
          <p className="mt-2 text-body-sm text-text-muted">{forum.description}</p>
        </div>
        {await canAccessForum(forum.id, "create") && <Link
          href={`/threads/new?forum=${forum.slug}`}
          className="button-primary"
        >
          New thread
        </Link>}
      </header>
      <form className="surface flex gap-3 p-3" role="search">
        <input
          className="field"
          name="q"
          defaultValue={q}
          aria-label="Search this forum"
          maxLength={200}
        />
        <button className="button-secondary">Search</button>
      </form>
      <section className="space-y-2">
        {threads.map((thread) => (
          <ThreadRow key={thread.id} thread={thread} />
        ))}
        {!threads.length && (
          <p className="surface p-8 text-text-muted">No threads found.</p>
        )}
      </section>
      <nav className="flex gap-3" aria-label="Pagination">
        {page > 1 && (
          <Link
            className="button-secondary"
            href={`?page=${page - 1}&q=${encodeURIComponent(q ?? "")}`}
          >
            Previous
          </Link>
        )}
        {threads.length === 30 && (
          <Link
            className="button-secondary"
            href={`?page=${page + 1}&q=${encodeURIComponent(q ?? "")}`}
          >
            Next
          </Link>
        )}
      </nav>
    </div>
  );
}
