"use client";

import { CheckIcon, CopyIcon, DownloadIcon, WrapTextIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@/components/ui/code-block";
import { cn } from "@/lib/utils";

const EXTENSIONS: Record<string, string> = {
  bash: "sh",
  csharp: "cs",
  docker: "Dockerfile",
  elixir: "ex",
  javascript: "js",
  kotlin: "kt",
  markdown: "md",
  python: "py",
  ruby: "rb",
  rust: "rs",
  typescript: "ts",
  yaml: "yml",
};

function fileName(language: string | null) {
  if (!language) return "codigo.txt";
  const ext = EXTENSIONS[language] ?? language;
  return ext === "Dockerfile" ? ext : `codigo.${ext}`;
}

function download(code: string, name: string) {
  const url = URL.createObjectURL(new Blob([code], { type: "text/plain" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

/** The frame's parts, shared with the editor's code block. */
export const FRAME = {
  shell:
    "my-[1.4em] rounded-[10px] bg-current/[0.06] p-1 text-[0.8125rem] text-current shadow-[0_0_0_1px_color-mix(in_oklab,currentColor_10%,transparent),0_1px_2px_rgb(0_0_0/0.05)] md:text-sm",
  header: "flex h-9 items-center gap-2 px-3 text-current/75",
  label:
    "font-mono text-[0.68rem] font-normal uppercase tracking-widest text-current/75",
  panel:
    "m-0 rounded-[7px] border border-current/10 bg-[var(--paper-bg,var(--background))] px-4 py-3 leading-relaxed",
};

const ACTION =
  "size-7 text-current/75 [&_svg:not([class*=size-])]:size-4 hover:bg-current/10 hover:text-current aria-pressed:text-current";

/**
 * The reader's code block frame: a tinted shell holding the header (language,
 * wrap, download, copy) and an inset panel in the paper's color with the code.
 */
export function CodeFrame({
  code,
  language,
  children,
}: {
  code: string;
  language: string | null;
  /** The lines, already highlighted on the server. */
  children: ReactNode;
}) {
  const t = useTranslations("code");
  const [wrap, setWrap] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = () =>
    navigator.clipboard
      .writeText(code)
      .then(() => setCopied(true))
      .catch(() => {});

  return (
    <CodeBlock
      className={cn(FRAME.shell, "gap-0 border-0 dark:bg-current/[0.06]")}
    >
      <CodeBlockHeader className={cn(FRAME.header, "pt-0")}>
        <CodeBlockTitle className={FRAME.label}>
          {language ?? t("plain")}
        </CodeBlockTitle>
        <CodeBlockActions className="my-0 ms-auto -me-1 gap-0.5">
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={t("wrap")}
            aria-pressed={wrap}
            className={ACTION}
            onClick={() => setWrap(!wrap)}
          >
            <WrapTextIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={t("download")}
            className={ACTION}
            onClick={() => download(code, fileName(language))}
          >
            <DownloadIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={copied ? t("copied") : t("copy")}
            className={ACTION}
            onClick={copy}
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
          </Button>
          <span aria-live="polite" className="sr-only">
            {copied ? t("copied") : ""}
          </span>
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent
        lineNumbers
        wrap={wrap}
        className={cn(
          FRAME.panel,
          "text-[1em] group-has-data-[slot=code-block-header]/code-block:pt-3 [&_[data-slot=code-block-line]]:before:text-current/35",
        )}
      >
        {children}
      </CodeBlockContent>
    </CodeBlock>
  );
}
