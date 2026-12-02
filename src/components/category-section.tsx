import { ForumRow } from "@/components/forum-row";
import type { ForumCategory } from "@/lib/domain-types";

export function CategorySection({ category }: { category: ForumCategory }) {
  return (
    <section aria-labelledby={`category-${category.slug}`} className="space-y-2">
      <div className="px-1 [overflow-wrap:anywhere]">
        <h2 id={`category-${category.slug}`} className="directory-label">{category.name}</h2>
        {category.description && <p className="mt-1 text-body-xs text-text-muted">{category.description}</p>}
      </div>
      <div className="directory-panel">
        {category.forums.map((forum) => <ForumRow key={forum.slug} forum={forum} />)}
      </div>
    </section>
  );
}
