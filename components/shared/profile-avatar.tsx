"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import { useEffect, useState } from "react";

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
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const resolvedSrc = !hasError && src ? src : FALLBACK_AVATAR;

  return (
    <Image
      src={resolvedSrc}
      alt={alt}
      width={size}
      height={size}
      unoptimized={resolvedSrc.endsWith(".svg")}
      onError={() => setHasError(true)}
      className={cn("rounded-full aspect-square object-cover", className)}
    />
  );
}
