"use client";

import { Bell, Mail, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { AccountMenu } from "@/components/account-menu";

interface NavbarAccount {
  readonly admin: boolean;
  readonly cartCount: number;
  readonly unreadCount: number;
  readonly username: string;
}

interface OutlawNavbarClientProps {
  readonly account?: NavbarAccount | null;
  readonly userId?: string;
  readonly avatarUrl?: string | null;
  readonly signOutAction?: () => Promise<void>;
}

export function OutlawNavbarClient({
  account = null,
  userId,
  avatarUrl,
  signOutAction,
}: OutlawNavbarClientProps) {
  return (
    <div className="flex shrink-0 items-center gap-1 sm:gap-2">
      {userId ? (
        <div className="hidden items-center gap-2 sm:flex">
          <Link href="/messages" aria-label="Messages" className="nav-icon-button"><Mail aria-hidden="true" className="size-4" strokeWidth={1.6} /></Link>
          <Link href="/notifications" aria-label={account?.unreadCount ? `Notifications, ${account.unreadCount} unread` : "Notifications"} className="nav-icon-button">
            <Bell aria-hidden="true" className="size-4" strokeWidth={1.6} />
            {account && account.unreadCount > 0 && <span aria-hidden="true" className="absolute -bottom-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[11px] font-medium text-black">{account.unreadCount > 99 ? "99+" : account.unreadCount}</span>}
          </Link>
          <Link href="/cart" aria-label={`Cart, ${account?.cartCount ?? 0} items`} className="nav-icon-button">
            <ShoppingCart aria-hidden="true" className="size-4" strokeWidth={1.6} />
            {account && account.cartCount > 0 && <span aria-hidden="true" className="absolute -bottom-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[11px] font-medium text-black">{account.cartCount > 99 ? "99+" : account.cartCount}</span>}
          </Link>
        </div>
      ) : (
        <>
          <Link href="/sign-in" className="inline-flex h-8 items-center px-3 text-body-sm font-medium text-text-secondary transition hover:text-text">Log in</Link>
          <Link href="/sign-up" className="nav-primary-button">Sign up</Link>
        </>
      )}
      {userId && <AccountMenu userId={userId} avatarUrl={avatarUrl} username={account?.username} admin={account?.admin} signOutAction={signOutAction} />}
    </div>
  );
}
