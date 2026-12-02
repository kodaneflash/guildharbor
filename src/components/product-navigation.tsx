"use client";

import { Drawer } from "@base-ui/react/drawer";
import { Handshake, House, Mail, MessagesSquare, PanelLeft, ReceiptText, Store, Users, Wallet, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { ForumSearch } from "@/components/forum-search";
import { BrandMark } from "@/components/brand-mark";
import { isNavigationItemActive, sidebarItems } from "@/components/navigation-config";
import { cn } from "@/lib/utils";

const icons = { home: House, market: Store, orders: ReceiptText, wallet: Wallet, referrals: Users, forum: MessagesSquare, messages: Mail, escrow: Handshake };
const toggleStyle = "grid size-10 shrink-0 place-items-center rounded-md text-text-secondary hover:bg-panel-strong hover:text-text";
const groupLabel = "mb-2 px-2 text-label-sm font-semibold uppercase tracking-[0.14em] text-text-muted";

function Sidebar({ close }: { close?: () => void }) {
  const pathname = usePathname();
  return <div className="space-y-6 px-4 py-5 [overflow-wrap:anywhere]" onClick={event => {
    if ((event.target as HTMLElement).closest("a")) close?.();
  }}>
    <BrandMark className="ml-1 min-h-12" />
    <nav aria-label="Product navigation" className="border-t border-border pt-5">
      <h2 className={groupLabel}>Explore</h2>
      {sidebarItems.map(item => {
        const Icon = icons[item.icon];
        const active = isNavigationItemActive(pathname, item.href);
        return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}
          className={cn("flex items-center gap-3 rounded-md px-2 py-2 text-body-sm text-text-muted hover:bg-panel-strong hover:text-text", active && "bg-panel-strong font-medium text-text")}>
          <Icon className="size-4" aria-hidden="true" />{item.label}
        </Link>;
      })}
    </nav>
  </div>;
}

export function ProductNavigation({ account, children }: { account: ReactNode; children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onResize = () => { if (desktop.matches) setSheetOpen(false); };
    desktop.addEventListener("change", onResize);
    return () => desktop.removeEventListener("change", onResize);
  }, []);

  return <div className={cn("min-h-screen", !collapsed && "lg:pl-60")}>
    <aside id="desktop-sidebar" className={cn("fixed inset-y-0 left-0 z-40 hidden w-60 overflow-y-auto border-r border-border bg-page", !collapsed && "lg:block")}>
      <Sidebar />
    </aside>
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-2 border-b border-border bg-page px-2 sm:px-5">
      <button className={cn(toggleStyle, "hidden lg:grid")} aria-controls="desktop-sidebar" aria-expanded={!collapsed} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setCollapsed(!collapsed)}><PanelLeft className="size-5" /></button>
      <Drawer.Root open={sheetOpen} onOpenChange={setSheetOpen} swipeDirection="left">
        <Drawer.Trigger aria-label="Open navigation" className={cn(toggleStyle, "lg:hidden")}><PanelLeft className="size-5" /></Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Backdrop className="fixed inset-0 z-[70] bg-black/70" />
          <Drawer.Viewport className="pointer-events-none fixed inset-0 z-[71] flex">
            <Drawer.Popup className="pointer-events-auto relative h-dvh w-[min(85vw,18rem)] overflow-y-auto border-r border-border bg-page">
              <Drawer.Title className="sr-only">Navigation</Drawer.Title>
              <Drawer.Close aria-label="Close navigation" className={cn(toggleStyle, "absolute right-2 top-4")}><X className="size-5" /></Drawer.Close>
              <Drawer.Content><Sidebar close={() => setSheetOpen(false)} /></Drawer.Content>
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
      <ForumSearch />
      {account}
    </header>
    {children}
  </div>;
}
