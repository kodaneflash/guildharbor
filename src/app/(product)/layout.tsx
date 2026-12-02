import { headers } from "next/headers";
import { VerificationBanner } from "@/components/verification-banner";
import { getAccess } from "@/lib/session";
import { communityNotice } from "@/components/access-notice";
import { AppShell } from "@/components/app-shell";

export default async function ProductLayout({ children }: { children: React.ReactNode }) {
  const isPreview = (await headers()).get("x-forum-preview") === "1";
  const notice = isPreview ? null : await communityNotice();
  const { user, allowed } = await getAccess();
  return <AppShell>{allowed && user && !user.emailVerified && <VerificationBanner email={user.email}/>}
    {notice ?? children}</AppShell>;
}
