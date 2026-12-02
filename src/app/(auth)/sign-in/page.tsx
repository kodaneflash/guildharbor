import { pageMetadata } from "@/lib/site-metadata";
import { safeReturnPath } from "@/lib/return-path";
import type { Metadata } from "next";

import { OutlawLogin } from "@/components/outlaw/login";
import {
  isDatabaseConfigured,
  isGoogleConfigured,
} from "@/lib/env";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return {
    ...pageMetadata("Sign in", "/sign-in"),
    robots: { index: Object.keys(await searchParams).length === 0, follow: false },
  };
}
export default async function SignInPage({ searchParams }: { searchParams: Promise<{ returnTo?: string }> }) {
  const returnTo = safeReturnPath((await searchParams).returnTo);
  return (
    <OutlawLogin
      returnTo={returnTo}
      isConfigured={isDatabaseConfigured}
      isGoogleConfigured={isGoogleConfigured}
    />
  );
}
