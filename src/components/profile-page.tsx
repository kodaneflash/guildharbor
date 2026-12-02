import {
  BadgeCheck,
  CalendarDays,
  Clock3,
  HeartHandshake,
  Send,
  Sparkles,
  Trophy,
  UserRound,
} from "lucide-react";
import Link from "next/link";

import { renderRichText } from "@/components/rich-text-content";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { UserAvatar } from "@/components/user-avatar";
import type { ProfileSummary } from "@/lib/domain-types";
import { cn } from "@/lib/utils";

const badgeIcons = { BadgeCheck, Trophy, HeartHandshake, Sparkles };

const profileTabs = [
  ["Overview", ""],
  ["Threads", "/threads"],
  ["Posts", "/posts"],
  ["Reputation", "/reputation"],
  ["Vouches", "/vouches"],
] as const;

export function ProfilePage({ profile, viewerId, showMemberText = true }: { profile: ProfileSummary; viewerId?: string; showMemberText?: boolean }) {
  return (
    <div className="site-container space-y-6 py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: "OUTLAW", href: "/" },
          { label: profile.username },
        ]}
      />

      <section className="relative min-h-[230px] overflow-hidden rounded-[var(--radius-card)] border border-border bg-panel shadow-[var(--shadow-card)]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgb(78_175_255_/_0.14),transparent_48%),linear-gradient(125deg,var(--panel),var(--panel-raised))]" />
        <div className="relative flex min-h-[230px] flex-col justify-end gap-5 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-8">
          <div className="flex items-end gap-4 sm:gap-6">
            <UserAvatar
              userId={profile.uid}
              src={profile.avatarUrl}
              eager
              size="xl"
              className="border-4 border-panel shadow-[0_0_0_1px_var(--border)]"
            />
            <div className="min-w-0 pb-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-display-sm text-text sm:text-display-lg">
                  {profile.displayName}
                </h1>
                {profile.emailVerified && <BadgeCheck
                  className="size-6 fill-cyan text-page"
                  aria-label="Email verified"
                />}
              </div>
              <p className="mt-2 text-body-sm font-semibold text-text-secondary">
                {profile.tagline}
              </p>
              {profile.discord && <p className="mt-1 text-body-xs text-category">Discord: {profile.discord}</p>}
              {profile.telegram && (
                <p className="mt-1 text-body-xs text-category">{profile.telegram}</p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-end">
            {profile.uid === viewerId ? (
              <Link className="button-secondary col-span-2" href="/settings/profile">
                Edit your profile
              </Link>
            ) : (
              <Link className="button-secondary col-span-2" href={`/messages?to=${encodeURIComponent(profile.username)}`}>
                <Send className="size-4" aria-hidden="true" /> Message {profile.username}
              </Link>
            )}
          </div>
        </div>
      </section>

      <nav
        aria-label="Profile sections"
        className="flex gap-1 overflow-x-auto rounded-2xl border border-border bg-panel p-1.5"
      >
        {profileTabs.map(([label, suffix]) => (
          <Link
            key={label}
            href={`/${profile.username}${suffix}`}
            className={cn(
              "shrink-0 rounded-xl px-3 py-2 text-body-sm font-medium text-text-muted hover:bg-panel-raised hover:text-text",
              label === "Overview" && "bg-panel-strong text-text",
            )}
          >
            {label}
          </Link>
        ))}
      </nav>

      <ProfileOverview profile={profile} showMemberText={showMemberText} />
    </div>
  );
}

function ProfileOverview({ profile, showMemberText }: { profile: ProfileSummary; showMemberText: boolean }) {
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[300px_minmax(0,1fr)_310px]">
      <aside className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            value={profile.reputation.toLocaleString()}
            label="Visible community reputation"
            accent
          />
          <StatCard
            value={profile.vouches.positive.toLocaleString()}
            label="Visible community vouches"
            accent
          />
        </div>
        <InfoRow icon={Clock3} label="Status" value={profile.lastSeen} />
        <InfoRow icon={UserRound} label="UID" value={profile.uid} />
        <InfoRow icon={CalendarDays} label="Join date" value={profile.joined} />
        <div className="surface p-5">
          <h2 className="text-body-sm font-semibold text-text">Awards</h2>
          {!profile.badges.length && (
            <p className="mt-3 text-body-xs text-text-muted">No awards yet.</p>
          )}
          <div className="mt-4 grid grid-cols-4 gap-3">
            {profile.badges.map((badge) => {
              const Icon =
                badgeIcons[badge.icon as keyof typeof badgeIcons] ?? BadgeCheck;
              return (
                <div
                  key={badge.label}
                  title={badge.label}
                  className={cn(
                    "grid aspect-square place-items-center rounded-md border border-border bg-page",
                    `text-${badge.tone}`,
                  )}
                >
                  <Icon className="size-5" />
                  <span className="sr-only">{badge.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </aside>

      <div className="space-y-5">
        <div className="grid grid-cols-2 overflow-hidden rounded-md border border-border bg-border sm:grid-cols-2">
          <StatCard
            value={profile.threads.toLocaleString()}
            label="Threads"
            compact
          />
          <StatCard
            value={profile.posts.toLocaleString()}
            label="Posts"
            compact
          />
        </div>
        <section className="surface p-5 sm:p-6">
          <h2 className="text-heading-md text-text">Groups</h2>
          {!profile.groups.length && (
            <p className="mt-3 text-body-sm text-text-muted">No groups.</p>
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {profile.groups.map((group) => (
              <div
                key={group.name}
                className="min-h-28 rounded-md border border-border bg-page p-4"
              >
                <span
                  className={cn(
                    "text-body-xs font-semibold uppercase tracking-[0.1em]",
                    `text-${group.tone}`,
                  )}
                >
                  {group.name}
                </span>
                <p className="mt-3 text-body-xs leading-5 text-text-muted">
                  {group.subtitle}
                </p>
              </div>
            ))}
          </div>
        </section>
        {showMemberText ? <>
        <section className="surface p-5 sm:p-6">
          <h2 className="text-heading-md text-text">About</h2>
          <p className="mt-4 text-body-sm leading-7 text-text-secondary">
            {profile.about || "No biography provided."}
          </p>
        </section>
        <section className="surface p-5 sm:p-6"><h2 className="text-heading-md text-text">Signature</h2><div className="prose-forum mt-4">{renderRichText(profile.signature)}</div></section>
        </> : <Link className="button-secondary" href={`/sign-in?returnTo=${encodeURIComponent(`/${profile.username}`)}`}>Sign in to read this member’s bio and signature</Link>}
      </div>

      <aside className="space-y-4">
        <div className="surface flex items-center gap-3 p-5">
          <span className="grid size-11 place-items-center rounded-full bg-trust/15 text-heading-md text-trust">
            {profile.years}
          </span>
          <div>
            <strong className="block text-body-sm uppercase text-text">
              Years of service
            </strong>
            <span className="text-body-xs text-text-muted">
              Community membership
            </span>
          </div>
        </div>
        <div className="surface flex items-center gap-3 p-5">
          <BadgeCheck className="size-6 fill-cyan text-page" />
          <strong className="text-body-sm uppercase text-text">
            Email verified
          </strong>
        </div>
        <section className="surface overflow-hidden">
          <h2 className="border-b border-border px-5 py-4 text-heading-md text-text">
            Latest activity
          </h2>
          {!profile.activity.length && (
            <p className="p-5 text-body-sm text-text-muted">No recent activity.</p>
          )}
          {profile.activity.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="block border-b border-border px-5 py-4 last:border-0 hover:bg-panel-raised"
            >
              <strong className="block text-body-sm text-text-secondary">
                {item.title}
              </strong>
              <span className="mt-1 block text-body-xs text-text-muted">
                {item.detail}
              </span>
            </Link>
          ))}
        </section>
      </aside>
    </div>
  );
}

function StatCard({
  value,
  label,
  accent = false,
  compact = false,
}: {
  value: string;
  label: string;
  accent?: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "bg-panel-raised text-center",
        compact ? "px-3 py-5" : "rounded-md border border-border px-3 py-5",
      )}
    >
      <strong
        className={cn(
          "block text-heading-xl",
          accent ? "text-trust" : "text-text",
        )}
      >
        {value}
      </strong>
      <span className="mt-1 block text-body-xs font-semibold text-text-muted">
        {label}
      </span>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Clock3;
  label: string;
  value: string;
}) {
  return (
    <div className="surface flex min-h-14 items-center gap-3 px-4">
      <Icon className="size-4 text-text-muted" />
      <span className="text-body-xs font-semibold text-text-muted">{label}</span>
      <strong className="ml-auto text-right text-body-xs text-text-secondary">
        {value}
      </strong>
    </div>
  );
}
