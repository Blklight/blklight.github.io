"use client";

import { useRef } from "react";
import {
  IMAGE_ACCEPT,
  uploadWithToast,
  useUploadToast,
} from "@/features/uploads/api";

/** A hidden file input: the files picked are uploaded one by one, each address handed on as it arrives. */
export function useImagePicker(
  onUploaded: (url: string) => void,
  multiple = false,
) {
  const input = useRef<HTMLInputElement>(null);
  const messages = useUploadToast("image");
  const picker = (
    <input
      ref={input}
      type="file"
      hidden
      accept={IMAGE_ACCEPT}
      multiple={multiple}
      onChange={async (event) => {
        const files = [...(event.currentTarget.files ?? [])];
        event.currentTarget.value = "";
        for (const file of files) {
          const uploaded = await uploadWithToast(file, "editor", messages);
          if (uploaded) onUploaded(uploaded.url);
        }
      }}
    />
  );
  return { picker, pick: () => input.current?.click() };
}
