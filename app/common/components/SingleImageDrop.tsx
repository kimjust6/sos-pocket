"use client";

import { uploadingImageFilesAtom } from "@/app/common/atoms/atoms";
import { SingleImageDropzone } from "@/app/common/components/SingleImageDropzone";
import { cn } from "@/lib/utils";
import { useAtom } from "jotai";
import { useState } from "react";

type InputProps = {
  className?: string;
  index: number;
};

export function SingleImageDropzoneUsage(props: InputProps) {
  const [file, setFile] = useState<File>();
  const [, setFilesArr] = useAtom(uploadingImageFilesAtom);

  const handleFileChange = (nextFile?: File) => {
    setFile(nextFile);
    setFilesArr((oldArr) => {
      const next = [...oldArr];
      next[props.index] = nextFile ?? null;
      return next;
    });
  };

  return (
    <section
      className={cn(
        "w-full flex items-center flex-col gap-2",
        props?.className
      )}>
      <SingleImageDropzone
        width={220}
        height={160}
        value={file}
        onChange={handleFileChange}
      />
    </section>
  );
}
