import ForumDirectory from "@/components/forum-directory";

import { pageMetadata } from "@/lib/site-metadata";

export const metadata = { ...pageMetadata("Forums", "/forums"), robots: { index: true, follow: true } };

export default function ForumsPage() {
  return <ForumDirectory />;
}
