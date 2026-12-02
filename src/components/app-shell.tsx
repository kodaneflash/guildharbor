import { Suspense } from "react";

import { Header } from "@/components/header";
import { ProductNavigation } from "@/components/product-navigation";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ProductNavigation account={<Suspense><Header /></Suspense>}>
      <main id="main-content" className="min-h-[calc(100dvh-3.5rem)]">
        {children}
      </main>
      <footer className="border-t border-border">
        <div className="site-container flex flex-col gap-3 py-8 text-body-xs text-text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 OUTLAW.</p>
          <nav className="flex flex-wrap gap-4" aria-label="Footer">
            <a href="/privacy" className="hover:text-text">
              Privacy
            </a>
            <a href="/terms" className="hover:text-text">Terms</a>
            <a href="/help" className="hover:text-text">Help</a>
            <a href="/support" className="hover:text-text">Support</a>
          </nav>
        </div>
      </footer>
    </ProductNavigation>
  );
}
