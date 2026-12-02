import type { Metadata } from "next";

import { metadataBase, siteDescription, siteTitle, socialImage } from "@/lib/site-metadata";
import { interVariable } from "@/lib/fonts";

import "./globals.css";

export const metadata: Metadata = {
  icons: { icon: "/outlaw-logo.png" },
  metadataBase,
  title: { default: siteTitle, template: "%s · OUTLAW" },
  description: siteDescription,
  openGraph: { type: "website", siteName: "OUTLAW", title: siteTitle, description: siteDescription, images: [socialImage] },
  twitter: { card: "summary_large_image", title: siteTitle, description: siteDescription, images: [socialImage] },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${interVariable.variable} h-full antialiased`}
    >
      <body className="min-h-screen">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-text focus:px-4 focus:py-2 focus:text-page-deep"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
