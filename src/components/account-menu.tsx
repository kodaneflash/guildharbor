"use client";

import { Menu } from "@base-ui/react/menu";
import {
  Bell,
  ShoppingCart,
  BadgeDollarSign,
  Mail,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
  UserRound,
  LogOut,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { UserAvatar } from "@/components/user-avatar";
import { cn } from "@/lib/utils";

interface AccountMenuProps {
  readonly userId: string;
  readonly avatarUrl?: string | null;
  readonly username?: string;
  readonly admin?: boolean;
  readonly signOutAction?: () => Promise<void>;
}

interface AccountMenuLink {
  readonly href: string;
  readonly icon: LucideIcon;
  readonly label: string;
}

const accountLinks = [
  { href: "/account", icon: UserRound, label: "Personal account" },
  { href: "/account/orders", icon: ReceiptText, label: "Purchases" },
  { href: "/account/refunds", icon: RotateCcw, label: "Refunds" },
  { href: "/settings/security", icon: ShieldCheck, label: "Account security" },
  { href: "/notifications", icon: Bell, label: "Notifications" },
  { href: "/cart", icon: ShoppingCart, label: "Cart" },
  { href: "/messages", icon: Mail, label: "Messages" },
  { href: "/affiliate", icon: BadgeDollarSign, label: "Affiliate" },
] as const satisfies readonly AccountMenuLink[];

function isActive(pathname: string, href: string) {
  if (href === "/account") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AccountMenu({ userId, avatarUrl, username, admin, signOutAction }: AccountMenuProps) {
  const pathname = usePathname();
  const name = username || "Account";
  const links = admin ? [...accountLinks, { href: "/admin", label: "Administration", icon: ShieldCheck }] : accountLinks;
  const row = "flex min-h-8 w-full cursor-pointer items-center gap-2.5 rounded-sm px-2 text-left text-sm text-text-secondary outline-none data-highlighted:bg-panel-strong data-highlighted:text-text";

  return <Menu.Root modal={false}>
    <Menu.Trigger aria-label="Open account menu" className="flex h-9 items-center gap-2 rounded-md px-1 hover:bg-panel-strong">
      <UserAvatar userId={userId} src={avatarUrl} size="sm" className="size-7 rounded-lg" />
      <span className="hidden max-w-32 truncate text-sm sm:block">{name}</span>
    </Menu.Trigger>
    <Menu.Portal>
      <Menu.Positioner align="end" sideOffset={8} collisionPadding={8} className="z-[75]">
        <Menu.Popup aria-label="Account menu" className="max-h-[var(--available-height)] w-56 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-md border border-border bg-[#1a1817] shadow-xl outline-none">
          <div className="truncate border-b border-border px-3 py-2.5 text-sm font-semibold">{name}</div>
          <div className="p-1">
            {links.map(({ href, icon: Icon, label }) => <Menu.LinkItem key={href} render={<Link href={href} />} aria-current={isActive(pathname, href) ? "page" : undefined} className={cn(row, isActive(pathname, href) && "text-text")}>
              <Icon aria-hidden="true" className="size-4 text-text-muted" />{label}
            </Menu.LinkItem>)}
          </div>
          {signOutAction && <form action={signOutAction} className="border-t border-border p-1">
            <Menu.Item nativeButton render={<button type="submit" />} closeOnClick={false} className={row}><LogOut aria-hidden="true" className="size-4 text-text-muted" />Log out</Menu.Item>
          </form>}
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  </Menu.Root>;
}
