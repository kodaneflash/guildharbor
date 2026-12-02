import type { MetadataRoute } from "next";
import { metadataBase } from "@/lib/site-metadata";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/feeds/"] },
    sitemap: new URL("/sitemap.xml", metadataBase).href,
  };
}
