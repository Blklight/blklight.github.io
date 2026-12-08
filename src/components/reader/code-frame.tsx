"use client";

import { CheckIcon, CopyIcon, DownloadIcon, WrapTextIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@/components/ui/code-block";
import type { CodeBlockOptions } from "@/features/documents/code-block-node";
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
 * The reader's code block frame: a tinted shell holding the header (file name
 * or language, wrap, download, copy), an inset panel in the paper's color
 * with the code, and the caption below. `error` tints it red.
 */
export function CodeFrame({
  code,
  language,
  options,
  children,
}: {
  code: string;
  language: string | null;
  options: CodeBlockOptions;
  /** The lines, already highlighted. */
  children: ReactNode;
}) {
  const { filename, caption, error, lineNumbers, start } = options;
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
      className={cn(
        FRAME.shell,
        "gap-0 border-0 dark:bg-current/[0.06]",
        error &&
          "bg-red-500/[0.08] shadow-[0_0_0_1px_rgb(239_68_68/0.4)] dark:bg-red-500/[0.1]",
      )}
    >
      <CodeBlockHeader className={cn(FRAME.header, "pt-0")}>
        {filename && (
          <CodeBlockTitle className="font-mono text-xs font-medium text-current/85">
            {filename}
          </CodeBlockTitle>
        )}
        <span
          className={cn(
            FRAME.label,
            "shrink-0",
            filename && "opacity-70",
            error && "text-red-600 dark:text-red-400",
          )}
        >
          {error ? t("error") : (language ?? t("plain"))}
        </span>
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
            onClick={() => download(code, filename ?? fileName(language))}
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
        lineNumbers={lineNumbers}
        startLine={start ?? 1}
        wrap={wrap}
        className={cn(
          FRAME.panel,
          "text-[1em] group-has-data-[slot=code-block-header]/code-block:pt-3 group-has-data-[slot=code-block-footer]/code-block:pb-3 [&_[data-slot=code-block-line]]:before:text-current/35",
          error && "border-red-500/30",
        )}
      >
        {children}
      </CodeBlockContent>
      {caption && (
        <CodeBlockFooter className="px-3 pt-2 pb-1.5 text-xs text-current/75">
          {caption}
        </CodeBlockFooter>
      )}
    </CodeBlock>
  );
}
