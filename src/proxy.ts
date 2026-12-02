import { isForumPreviewPath, isProfilePath } from "@/lib/profile-path";
import { getSessionCookie } from "better-auth/cookies";
import { authenticationPaths, safeReturnPath } from "@/lib/return-path";

import { randomBytes } from "node:crypto";

import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
  const nonce = randomBytes(16).toString("base64");
  const isProduction = process.env.NODE_ENV === "production";
  const contentSecurityPolicy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isProduction ? "" : " 'unsafe-eval'"}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self' data:",
    "connect-src 'self' https://*.neon.tech wss://*.neon.tech https://*.upstash.io https://appleid.apple.com https://accounts.google.com https://oauth2.googleapis.com https://*.r2.cloudflarestorage.com https://challenges.cloudflare.com",
    "frame-src https://challenges.cloudflare.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://appleid.apple.com https://accounts.google.com",
    "frame-ancestors 'none'",
    ...(isProduction ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("x-forum-preview", isForumPreviewPath(request.nextUrl.pathname) ? "1" : "0");
  requestHeaders.set("x-product-path", safeReturnPath(request.nextUrl.pathname + request.nextUrl.search));
  requestHeaders.set("Content-Security-Policy", contentSecurityPolicy);
  const isDocument = !request.nextUrl.pathname.startsWith("/api/") && !request.nextUrl.pathname.startsWith("/feeds/");
  const legacy = request.nextUrl.pathname.replace(/^\/members(?=\/)/, "");
  if (legacy !== request.nextUrl.pathname && isProfilePath(legacy)) {
    const target = request.nextUrl.clone();
    target.pathname = legacy;
    return NextResponse.redirect(target, 308);
  }
  const needsSignIn = isDocument && !isForumPreviewPath(request.nextUrl.pathname) && !isProfilePath(request.nextUrl.pathname) && !authenticationPaths.has(request.nextUrl.pathname) && !getSessionCookie(request, { cookiePrefix: "outlaw" });
  const destination = new URL("/sign-in", request.url);
  destination.searchParams.set("returnTo", safeReturnPath(request.nextUrl.pathname + request.nextUrl.search));
  const response = needsSignIn ? NextResponse.redirect(destination) : NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", contentSecurityPolicy);
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  if (!isForumPreviewPath(request.nextUrl.pathname) && !isProfilePath(request.nextUrl.pathname) && request.nextUrl.pathname !== "/sign-in") response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  if (isProduction)
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains; preload",
    );
  return response;
}

export const config = {
  matcher: [
    "/((?!robots\\.txt$|sitemap\\.xml$|api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff|woff2)$).*)",
  ],
};
