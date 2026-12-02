import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

export function BrandMark({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <Link
      href="/"
      aria-label="OUTLAW home"
      className={cn("inline-flex items-center gap-2 outline-none focus-visible:ring-2 focus-visible:ring-focus", className)}
    >
      <Image src="/outlaw-logo.png" alt="" width={60} height={46} priority />
      {!compact && (
        <span className="text-body-sm font-semibold tracking-[0.16em] text-text-secondary">
          OUTLAW
        </span>
      )}
    </Link>
  );
}
