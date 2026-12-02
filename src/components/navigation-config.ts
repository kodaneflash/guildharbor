export const sidebarItems = [
  { label: "Home", href: "/", icon: "home" },
  { label: "Marketplace", href: "/marketplace", icon: "market" },
  { label: "Forum", href: "/forums", icon: "forum" },
  { label: "Escrow", href: "/escrow", icon: "escrow" },
  { label: "Messages", href: "/messages", icon: "messages" },
  { label: "Orders", href: "/account/orders", icon: "orders" },
  { label: "Wallet", href: "/account/wallet", icon: "wallet" },
  { label: "Referrals", href: "/affiliate", icon: "referrals" },
] as const;

export function isNavigationItemActive(pathname: string, href: string) {
  if (href === "/") return pathname === href;
  if (href === "/forums" && (pathname === "/threads" || pathname.startsWith("/threads/"))) return true;
  return pathname === href || pathname.startsWith(`${href}/`);
}
