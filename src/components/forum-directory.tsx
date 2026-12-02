import Link from "next/link";
import { Shoutbox } from "@/components/shoutbox";
import { CategorySection } from "@/components/category-section";
import { getAccess } from "@/lib/session";
import { publicForums } from "@/db/queries/public-forums";
import { forumCategories } from "@/db/queries/community";

export default async function ForumDirectory({ showChat = false }: { showChat?: boolean } = {}) {
  const access = await getAccess();
  if (!access.allowed) {
    const groups = Map.groupBy(await publicForums(), row => row.category.title);
    const directory = <div className="space-y-6"><h1 className="text-display-sm">Forums</h1>
      {Array.from(groups, ([title, rows]) => <section key={title}><h2 className="directory-label">{title}</h2>
        {rows.map(({ forum }) => <a className="surface block p-4" key={forum.id} href={`/forums/${forum.slug}`}>{forum.title}</a>)}</section>)}
    </div>;
    return (
      <div className="site-container py-8">
        {access.user ? directory : (
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
            {directory}
            <aside aria-labelledby="guest-welcome" className="forum-welcome hidden overflow-hidden rounded-xl border border-white/10 bg-black lg:block">
              <h3 id="guest-welcome" className="px-4 pt-3.5 pb-1 text-[11.52px] leading-[1.2] font-bold tracking-[0.14em] text-[#776d68] uppercase">Welcome!</h3>
              <div className="space-y-3 px-4 pt-4 pb-5">
                <p className="text-sm leading-[1.7] text-[#a39892]">Join our community to start discussions, earn coins and level up!</p>
                <div className="flex gap-2">
                  <Link href="/sign-up" className="nav-primary-button flex-1">Sign up</Link>
                  <Link href="/sign-in" className="inline-flex h-8 flex-1 items-center justify-center rounded-[4px] border border-white/10 px-3 text-sm font-medium text-[#ece6e1] transition-colors hover:border-white/20 hover:text-white">Log in</Link>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    );
  }
  const categories = await forumCategories();
  return (
    <div className="forum-directory">
      <h1 className="sr-only">Forums</h1>
      {showChat && <Shoutbox />}
      {categories.map((category) => (
        <CategorySection key={category.slug} category={category} />
      ))}
      {!categories.length && (
        <p className="surface p-8 text-text-muted">No forums available yet.</p>
      )}
    </div>
  );
}
