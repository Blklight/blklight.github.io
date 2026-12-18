"use client";

import "@/components/dossier/dossier.css";
import { useTranslations } from "next-intl";
import { Spine, spineWidth } from "@/components/binding/spine";
import { DossierBackCover } from "@/components/dossier/dossier-back-cover";
import { DossierCover } from "@/components/dossier/dossier-cover";
import { PANEL_W } from "@/components/dossier/geometry";
import type { TrailFull } from "../api";
import { isPublished } from "./types";

const COVER_H = 760;
/** The shelf prints its spines at this height; here they grow with the folder. */
const SPINE_H = 440;
const SPINE_SCALE = COVER_H / SPINE_H;

/** The folder opened flat, outside up: back, spine and front, as it will stand on the shelf. */
export function TrailJacket({
  trail,
  title,
  description,
}: {
  trail: TrailFull;
  title: string;
  description: string;
}) {
  const t = useTranslations("trailDesk");
  const tr = useTranslations("trail");
  const ts = useTranslations("shelf");
  // Readers count only what is published.
  const items = trail.items.filter(isPublished);
  const code = trail.code ?? "";
  const name = title.trim() || t("untitled");
  const author = trail.author.displayName || trail.author.username;
  const spineW = spineWidth("trail", items.length);
  const width = PANEL_W * 2 + spineW * SPINE_SCALE;

  return (
    <div
      aria-hidden
      inert
      className="relative shrink-0 self-center shadow-[0_18px_30px_-16px_rgb(0_0_0/0.55)] [--jacket:0.23] min-[380px]:[--jacket:0.28] sm:[--jacket:0.46] 2xl:[--jacket:0.5]"
      style={{
        width: `calc(${width}px * var(--jacket))`,
        height: `calc(${COVER_H}px * var(--jacket))`,
      }}
    >
      <div
        className="absolute top-0 left-0 flex origin-top-left"
        style={{ width, height: COVER_H, transform: "scale(var(--jacket))" }}
      >
        <div className="shrink-0" style={{ width: PANEL_W }}>
          <DossierBackCover
            description={description.trim()}
            tabs={trail.sections.map((s) => ({
              ...s,
              count: items.filter((i) => i.sectionId === s.id).length,
            }))}
            author={author}
            code={code}
          />
        </div>
        <div
          className="relative shrink-0"
          style={{ width: spineW * SPINE_SCALE }}
        >
          <Spine
            data={{
              kind: "trail",
              label: ts("spineLabel"),
              title: name,
              meta: [author, code].filter(Boolean).join(" · "),
              colors: trail.sections.flatMap((s) => (s.color ? [s.color] : [])),
            }}
            style={{
              width: spineW,
              height: SPINE_H,
              transform: `scale(${SPINE_SCALE})`,
              transformOrigin: "top left",
            }}
          />
          <div className="absolute inset-0 shadow-[inset_7px_0_7px_-5px_rgb(0_0_0/0.7),inset_-7px_0_7px_-5px_rgb(0_0_0/0.7),inset_0_0_0_1px_rgb(0_0_0/0.35)]" />
        </div>
        <div className="shrink-0" style={{ width: PANEL_W }}>
          <DossierCover
            cover={{
              code: code || "—",
              title: name,
              statusLabel: t(
                trail.status === "published" ? "published" : "draft",
              ),
              subtitle: tr("subtitle", { count: items.length }),
              author,
            }}
            readFlags={items.map(() => false)}
            onOpen={() => {}}
          />
        </div>
      </div>
    </div>
  );
}
