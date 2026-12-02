import type { Metadata } from "next";

export const metadataBase = new URL(process.env.NEXT_PUBLIC_APP_URL ?? "https://outlaw.st");
export const siteTitle = "OUTLAW — Private Community";
export const siteDescription = "A members-only community forum.";
export const socialImage = { url: "/outlawogimage.png", width: 1732, height: 908, alt: "OUTLAW" };

export function pagePath(path: string, page: number) {
  return page > 1 ? `${path}?page=${page}` : path;
}

export function pageMetadata(name: string, path: string, page = 1, description = siteDescription): Metadata {
  const title = page > 1 ? `${name} · Page ${page}` : name;
  const canonical = pagePath(path, page);
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { type: "website", siteName: "OUTLAW", title: `${title} · OUTLAW`, description, url: canonical, images: [socialImage] },
    twitter: { card: "summary_large_image", title: `${title} · OUTLAW`, description, images: [socialImage] },
  };
}
