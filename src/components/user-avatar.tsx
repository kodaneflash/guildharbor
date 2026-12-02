"use client";

import { Blobatar } from "@blobatar/react";
import Image from "next/image";
import { useState } from "react";

import { cn } from "@/lib/utils";

export function UserAvatar({
  userId,
  src,
  eager = false,
  size = "md",
  className,
}: {
  userId: string;
  src?: string | null;
  eager?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const sizeClass = {
    sm: "size-8 text-label-sm",
    md: "size-11 text-body-xs",
    lg: "size-16 text-body-md",
    xl: "size-32 text-display-sm sm:size-40",
  }[size];

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10",
        sizeClass,
        className,
      )}
    >
      {src?.startsWith("/api/files/") && src !== failedSrc ? (
        <Image
          unoptimized
          src={src}
          alt=""
          fill
          loading={eager ? "eager" : "lazy"}
          sizes={
            size === "xl"
              ? "160px"
              : size === "lg"
                ? "128px"
                : size === "md"
                  ? "44px"
                  : "32px"
          }
          className="object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <Blobatar name={userId} className="size-full" />
      )}
    </span>
  );
}
