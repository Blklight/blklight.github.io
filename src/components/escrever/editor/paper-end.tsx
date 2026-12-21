"use client";

import { useTranslations } from "next-intl";
import { DocumentFooterRenderer } from "@/components/document/letterhead-renderer";
import {
  isSignatureVisible,
  SignatureBlock,
} from "@/components/document/signature-block";
import type { DocumentFooter, PaperColors } from "@/components/document/types";
import type { DesignTab } from "@/components/escrever/design/sidebar";
import { DesignRegion } from "@/components/escrever/side-panel";
import type { LetterheadTextContext } from "@/features/documents/design/letterhead-text";
import type { SignatureContext } from "@/features/documents/design/signature";

type RegionProps = Omit<Parameters<typeof DesignRegion>[0], "children">;

/** The paper's last parts: the author's signature (contracts sign in the text instead) and the footer letterhead. */
export function PaperEnd({
  isContract,
  signatureContext,
  letterheadContext,
  footer,
  paperColors,
  region,
}: {
  isContract: boolean;
  signatureContext: SignatureContext;
  letterheadContext: LetterheadTextContext;
  footer: DocumentFooter;
  paperColors: PaperColors | null;
  region: (tab: DesignTab) => RegionProps;
}) {
  const t = useTranslations("editor");
  return (
    <>
      {!isContract && isSignatureVisible(signatureContext) && (
        <DesignRegion {...region("signature")} className="mt-12">
          <SignatureBlock
            context={signatureContext}
            color={paperColors?.text}
            background={paperColors?.bg}
          />
        </DesignRegion>
      )}
      {footer.enabled && (
        <DesignRegion
          {...region("letterhead")}
          label={t("footer")}
          className="mt-4"
        >
          <DocumentFooterRenderer
            footer={footer}
            textContext={letterheadContext}
          />
        </DesignRegion>
      )}
    </>
  );
}
