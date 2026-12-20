"use client";

import { cn } from "@/lib/utils";
import { Footprints } from "lucide-react";
import { useEffect, useMemo } from "react";

interface FileThumbnailProps {
  file?: File | null;
  alt?: string;
  className?: string;
  iconClassName?: string;
}

/**
 * Renders an object-URL preview for a client-side File, falling back to a shoe icon.
 */
export function FileThumbnail({
  file,
  alt = "Shoe photo",
  className = "h-10 w-10",
  iconClassName = "h-5 w-5",
}: FileThumbnailProps) {
  const url = useMemo(
    () => (file instanceof File ? URL.createObjectURL(file) : null),
    [file]
  );

  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);

  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={alt}
        className={cn("shrink-0 rounded-lg border object-cover", className)}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground",
        className
      )}>
      <Footprints className={iconClassName} />
    </div>
  );
}
