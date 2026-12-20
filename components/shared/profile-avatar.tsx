"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import { useState } from "react";

const FALLBACK_AVATAR = "/images/avatar-fallback.svg";

interface ProfileAvatarProps {
  src?: string | null;
  alt?: string;
  size?: number;
  className?: string;
}

export function ProfileAvatar({
  src,
  alt = "Profile picture",
  size = 40,
  className,
}: ProfileAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const hasError = Boolean(src && failedSrc === src);
  const resolvedSrc = !hasError && src ? src : FALLBACK_AVATAR;

  return (
    <Image
      src={resolvedSrc}
      alt={alt}
      width={size}
      height={size}
      unoptimized={resolvedSrc.endsWith(".svg")}
      onError={() => {
        if (src) setFailedSrc(src);
      }}
      className={cn("rounded-full aspect-square object-cover", className)}
    />
  );
}
