"use client";

import { useState } from "react";
import Image from "next/image";

function isHttpUrl(value) {
  if (!value || typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function initialsFor(user) {
  const label = (user?.name || user?.email || "?").trim();
  const parts = label.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
  }
  return label.charAt(0).toUpperCase() || "?";
}

/**
 * Round avatar showing the user's profile image URL when one is set,
 * falling back to initials. Reused by the sidebar, topbar, drawer
 * and profile header so the identity treatment stays consistent.
 */
export default function UserAvatar({ user, size = "md", className = "" }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = isHttpUrl(user?.image) && !imageFailed;

  const sizeClasses =
    size === "lg"
      ? "h-16 w-16 text-xl"
      : size === "sm"
        ? "h-8 w-8 text-xs"
        : "h-10 w-10 text-sm";

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink font-bold text-lime-pop ring-1 ring-ink/10 ${sizeClasses} ${className}`}
    >
      {showImage ? (
        <Image
          src={user.image}
          alt=""
          fill
          sizes={size === "lg" ? "64px" : size === "sm" ? "32px" : "40px"}
          className="object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        initialsFor(user)
      )}
    </span>
  );
}

export { isHttpUrl };
