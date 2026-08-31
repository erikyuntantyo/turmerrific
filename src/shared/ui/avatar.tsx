"use client";

import * as React from "react";
import Image from "next/image";
import { createHash } from "crypto";

import { cn } from "@/shared/utils/utils";

function md5(str: string): string {
  return createHash("md5").update(str.trim().toLowerCase()).digest("hex");
}

function getGravatarUrl(email?: string, size = 80): string | null {
  if (!email) return null;
  const hash = md5(email);
  return `https://www.gravatar.com/avatar/${hash}?s=${size}&d=404`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Pastel palette mirrors the catalog/work ProjectCard stack-pill colors — deterministic
// per name, so the same person gets the same color everywhere (table row + edit dialog).
const initialsColors = [
  "bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-200",
  "bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-200",
  "bg-lime-100 dark:bg-lime-900/40 text-lime-800 dark:text-lime-200",
  "bg-cyan-100 dark:bg-cyan-900/40 text-cyan-800 dark:text-cyan-200",
  "bg-violet-100 dark:bg-violet-900/40 text-violet-800 dark:text-violet-200",
  "bg-rose-100 dark:bg-rose-900/40 text-rose-800 dark:text-rose-200",
];

function colorForName(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return initialsColors[Math.abs(hash) % initialsColors.length];
}

function Avatar({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar"
      className={cn("relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full", className)}
      {...props}
    />
  );
}

function AvatarImage({
  className,
  src,
  alt,
  email,
  name,
}: {
  className?: string;
  src?: string;
  alt?: string;
  email?: string;
  // Fallback to initials when there's no image (or it fails to load) — falls back
  // further to the generic silhouette icon if name isn't passed either.
  name?: string;
}) {
  const [hasError, setHasError] = React.useState(false);

  // src and gravatar-from-email are already unified into one candidate URL — only
  // ever one <Image> load attempt, so one onError is enough (no separate retry tier).
  const imageSrc = src || (email ? getGravatarUrl(email) : null);

  if (!imageSrc || hasError) {
    return <AvatarPlaceholder className={className} name={name} />;
  }

  return (
    <Image
      data-slot="avatar-image"
      src={imageSrc}
      alt={alt || ""}
      fill
      sizes="100%"
      className={cn("aspect-square h-full w-full object-cover", className)}
      onError={() => setHasError(true)}
    />
  );
}

function AvatarPlaceholder({ className, name }: { className?: string; name?: string }) {
  const initials = name ? getInitials(name) : "";

  if (initials && name) {
    return (
      <div
        data-slot="avatar-fallback"
        className={cn(
          "flex h-full w-full items-center justify-center text-sm font-medium",
          colorForName(name),
          className,
        )}
      >
        {initials}
      </div>
    );
  }

  return (
    <div
      data-slot="avatar-fallback"
      className={cn("bg-muted flex h-full w-full items-center justify-center", className)}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
      >
        <circle cx="12" cy="8" r="4" className="fill-muted-foreground" />
        <path d="M4 20c0-4.418 3.582-8 8-8s8 3.582 8 8" className="fill-muted-foreground" />
      </svg>
    </div>
  );
}

function AvatarFallback({ className, children }: React.ComponentProps<"div">) {
  if (children) {
    return (
      <div
        data-slot="avatar-fallback"
        className={cn(
          "bg-muted flex h-full w-full items-center justify-center rounded-full text-sm font-medium",
          className,
        )}
      >
        {children}
      </div>
    );
  }
  return <AvatarPlaceholder className={className} />;
}

export { Avatar, AvatarImage, AvatarFallback };
