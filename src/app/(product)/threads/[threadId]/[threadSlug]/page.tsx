import { and, eq } from "drizzle-orm";
import { createReadDatabase } from "@/db/client";
import { threadSubscriptions } from "@/db/schema";
import { requireMember } from "@/lib/session";
import { ForumControls } from "@/components/forum-controls";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { publicThread } from "@/db/queries/public-forums";
import { PostCard } from "@/components/post-card";
import { findThread, threadPosts, pageNumber } from "@/db/queries/community";
import { ReplyForm } from "@/components/reply-form";
import { getAccess } from "@/lib/session";
import { pageMetadata, pagePath } from "@/lib/site-metadata";

type Props = {
  params: Promise<{ threadId: string; threadSlug: string }>;
  searchParams: Promise<{ page?: string }>;
};

export async function generateMetadata({ params, searchParams }: Props) {
  const { threadId } = await params;
  const id = Number(threadId);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const preview = await publicThread(id);
  const thread = preview ?? ((await getAccess()).allowed ? await findThread(id) : null);
  if (!thread) notFound();
  const page = pageNumber((await searchParams).page);
  return { ...pageMetadata(thread.title, `/threads/${id}/${thread.slug}`, page), robots: { index: Boolean(preview) && page === 1, follow: Boolean(preview) } };
}

export default async function ThreadPage({ params, searchParams }: Props) {
  const { threadId, threadSlug } = await params;
  const id = Number(threadId);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const preview = await publicThread(id);
  const thread = preview ?? ((await getAccess()).allowed ? await findThread(id) : null);
  if (!thread) notFound();
  const page = pageNumber((await searchParams).page);
  if (thread.slug !== threadSlug) redirect(pagePath(`/threads/${thread.id}/${thread.slug}`, page));
  if (!(await getAccess()).allowed) {
    const path = pagePath(`/threads/${thread.id}/${thread.slug}`, page);
    return <div className="site-container space-y-6 py-8"><h1 className="text-display-sm">{thread.title}</h1>
      <p>{thread.replyCount} replies</p><Link className="button-primary" href={`/sign-in?returnTo=${encodeURIComponent(path)}`}>Sign in to read the discussion</Link></div>;
  }
  const memberThread = await findThread(id);
  if (!memberThread) notFound();
  const posts = await threadPosts(id, page);
  const access = await requireMember();
  const [subscription] = await createReadDatabase().select().from(threadSubscriptions).where(and(eq(threadSubscriptions.threadId, id), eq(threadSubscriptions.userId, access.user.id)));
  return (
    <div className="site-container space-y-6 py-8">
      <h1 className="text-display-sm">{thread.title}</h1>
      <p className="text-body-xs text-text-muted">{thread.replyCount} replies</p>
      {access.user.emailVerified && <ForumControls threadId={id} subscribed={Boolean(subscription)} moderator={access.permissions.some(permission => ["admin.manage", "forum.moderate"].includes(permission))} locked={memberThread.status !== "open"} pinned={memberThread.isPinned} />}
      {posts.map((post) => (
        <PostCard key={post.id} post={post} threadOpen={memberThread.status === "open"} />
      ))}
      {!posts.length && <p className="surface p-6">No posts on this page.</p>}
      <nav className="flex gap-3" aria-label="Pagination">
        {page > 1 && <Link href={`?page=${page - 1}`}>Previous</Link>}
        {posts.length === 30 && <Link href={`?page=${page + 1}`}>Next</Link>}
      </nav>
      {!access.user.emailVerified ? null : memberThread.status === "open" ? (
        <ReplyForm threadId={id} />
      ) : (
        <p className="surface p-6 text-text-muted">
          This thread is closed to replies.
        </p>
      )}
    </div>
  );
}
