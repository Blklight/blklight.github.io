"use client";

import { CoverImage } from "@/components/document/cover-image";
import {
  type CoverImageSettings,
  DEFAULT_COVER_SETTINGS,
} from "@/components/document/cover-image-editor";
import {
  PROFILE_DOCS_PARAMS,
  useAuthorDocuments,
} from "@/features/profile/queries";
import { cn } from "@/lib/utils";

const BAND = "h-52 w-full border border-foreground md:h-96";
const MAX_TILES = 4;

/**
 * The profile's cover band: the author's own cover, or a collage of their
 * latest document covers, or a plain hatched band. Never empty.
 */
export function ProfileBanner({
  username,
  coverUrl,
  coverSettings,
  showWork,
  className,
}: {
  username: string;
  coverUrl: string | null;
  /** The document cover look (focal point, zoom, filter, textures, print). */
  coverSettings?: Partial<CoverImageSettings> | null;
  /** False while access is unresolved or the viewer may not see the work. */
  showWork: boolean;
  className?: string;
}) {
  const { data } = useAuthorDocuments(username, PROFILE_DOCS_PARAMS, {
    enabled: showWork && !coverUrl,
  });

  if (coverUrl)
    return (
      <div data-testid="profile-cover">
        <CoverImage
          src={coverUrl}
          cover={{ ...DEFAULT_COVER_SETTINGS, ...coverSettings }}
          className={cn(BAND, className)}
          // The band sets its own height; the stored one is for documents.
          style={{ height: undefined }}
        />
      </div>
    );

  const covers = showWork
    ? (data?.pages[0]?.items ?? [])
        .map((item) => item.coverImageUrl)
        .filter((url): url is string => Boolean(url))
        .slice(0, MAX_TILES)
    : [];

  if (covers.length === 0)
    return (
      <div
        data-testid="profile-band"
        className={cn(
          BAND,
          "bg-muted bg-[repeating-linear-gradient(135deg,var(--border)_0_1px,transparent_1px_14px)]",
          className,
        )}
      />
    );

  return (
    <div
      data-testid="profile-showcase"
      className={cn(
        BAND,
        "grid gap-px overflow-hidden bg-foreground",
        className,
      )}
      style={{
        gridTemplateColumns: `repeat(${covers.length}, minmax(0, 1fr))`,
      }}
    >
      {covers.map((url) => (
        // biome-ignore lint/performance/noImgElement: same reason as the cover above
        <img key={url} src={url} alt="" className="size-full object-cover" />
      ))}
    </div>
  );
}
