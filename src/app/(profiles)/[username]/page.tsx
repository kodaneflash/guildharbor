
import { pageMetadata } from "@/lib/site-metadata";
import { notFound } from "next/navigation";

import { ProfilePage } from "@/components/profile-page";
import { resolvePublicProfile } from "@/db/resolve-profile";
import { getAccess } from "@/lib/session";

type MemberPageProps = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: MemberPageProps) {
  const profile = await resolvePublicProfile((await params).username);
  if (!profile) notFound();
  return { ...pageMetadata(profile.displayName, `/${profile.username}`, 1, `Member profile for ${profile.username} on OUTLAW.`), robots: { index: true, follow: true } };
}

export default async function MemberPage({ params }: MemberPageProps) {

  const { username } = await params;
  const [access, profile] = await Promise.all([
    getAccess(),
    resolvePublicProfile(username),
  ]);
  if (!profile) notFound();
  return <ProfilePage profile={profile} viewerId={access.user?.id} showMemberText={access.allowed} />;
}
