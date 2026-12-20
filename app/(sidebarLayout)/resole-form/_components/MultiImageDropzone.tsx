"use client";

import { cn } from "@/lib/utils";
import { UploadCloud, X } from "lucide-react";
import { useEffect, useMemo } from "react";
import { useDropzone } from "react-dropzone";

const MAX_PHOTOS = 5;

interface MultiImageDropzoneProps {
  value?: File[];
  onChange: (files: File[]) => void;
  disabled?: boolean;
  className?: string;
}

export function MultiImageDropzone({
  value = [],
  onChange,
  disabled = false,
  className,
}: MultiImageDropzoneProps) {
  const previews = useMemo(
    () => value.map((file) => URL.createObjectURL(file)),
    [value]
  );

  useEffect(() => {
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previews]);

  const { getRootProps, getInputProps, isDragAccept, isDragReject, isFocused } =
    useDropzone({
      accept: { "image/*": [] },
      multiple: true,
      disabled: disabled || value.length >= MAX_PHOTOS,
      onDrop: (acceptedFiles) => {
        if (!acceptedFiles.length) return;
        const merged = [...value, ...acceptedFiles].slice(0, MAX_PHOTOS);
        onChange(merged);
      },
    });

  const handleRemove = (idx: number) => {
    onChange(value.filter((_, i) => i !== idx));
  };

  return (
    <div className={cn("space-y-3", className)}>
      {value.length < MAX_PHOTOS && (
        <div
          {...getRootProps()}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 px-4 py-6 text-center transition-colors hover:bg-muted/40",
            isFocused && "border-primary ring-1 ring-primary",
            isDragAccept && "border-primary bg-primary/5",
            isDragReject && "border-destructive bg-destructive/5",
            disabled && "cursor-not-allowed opacity-50"
          )}>
          <input {...getInputProps()} />
          <UploadCloud className="mb-2 h-6 w-6 text-muted-foreground" />
          <p className="text-xs font-medium text-foreground">
            Drag &amp; drop photos here, or click to browse
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            PNG, JPG, or WEBP
          </p>
        </div>
      )}

      {previews.length > 0 && (
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
          {previews.map((src, idx) => (
            <div
              key={`${value[idx]?.name ?? "img"}-${idx}`}
              className="group relative aspect-square overflow-hidden rounded-lg border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`Uploaded shoe photo ${idx + 1}`}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                aria-label={`Remove photo ${idx + 1}`}
                onClick={() => handleRemove(idx)}
                className="absolute right-1 top-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm transition-transform hover:scale-105 hover:bg-destructive hover:text-destructive-foreground">
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
