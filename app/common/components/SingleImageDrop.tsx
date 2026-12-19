"use client";

import { SingleImageDropzone } from "@/app/common/components/SingleImageDropzone";
import { useEdgeStore } from "@/app/common/utils/edgestore";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useAtom } from "jotai";
import { uploadingImageAtom } from "@/app/common/atoms/atoms";

type InputProps = {
  className?: string;
  index: number;
};
export function SingleImageDropzoneUsage(props: InputProps) {
  const [file, setFile] = useState<File>();
  const [imgArr, setImgArr] = useAtom(uploadingImageAtom);
  const { edgestore } = useEdgeStore();

  const uploadFile = async (file?: File) => {
    if (file) {
      setImgArr((oldArr: string[]) => {
        const next = [...oldArr];
        next[props.index] = "";
        return next;
      });
      try {
        const res = await edgestore.publicFiles.upload({
          file,
        });
        if (res?.url) {
          setImgArr((oldArr: string[]) => {
            const next = [...oldArr];
            next[props.index] = res.url;
            return next;
          });
        }
      } catch (err) {
        console.error("Image upload failed:", err);
      }
    } else {
      setImgArr((oldArr: string[]) =>
        oldArr.filter((_, idx) => idx !== props.index)
      );
    }
  };

  return (
    <section
      className={cn(
        "w-full flex items-center flex-col gap-2",
        props?.className
      )}>
      <SingleImageDropzone
        width={200}
        height={160}
        value={file}
        onChange={(file: any) => {
          setFile(file);
          uploadFile(file);
        }}
      />
      {/* <Button
        onClick={async () => {
          if (file) {
            const res = await edgestore.publicFiles.upload({
              file,
              onProgressChange: (progress: any) => {
                // you can use this to show a progress bar
                console.log(progress);
              },
            });
            // you can run some server action or api here
            // to add the necessary data to your database
            console.log(res);
          }
        }}>
        Upload
      </Button> */}
    </section>
  );
}
