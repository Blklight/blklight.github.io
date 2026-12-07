import { ImageResponse } from "next/og";
import { normalizeCoverStyle } from "@/components/binding/cover/style";
import { getPublicBook } from "@/features/books/public-api.server";

export const alt = "Blklight";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The link preview: the book's front, in its colours, beside its title and author. */
export default async function Image({
  params,
}: {
  params: Promise<{ username: string; slug: string }>;
}) {
  const { username, slug } = await params;
  const book = await getPublicBook(username, slug);
  const title = book?.title ?? "Blklight";
  const author = book ? book.author.displayName || book.author.username : "";
  const style = normalizeCoverStyle(book?.coverStyle, !!book?.coverImageUrl);
  const image = style.mode === "image" ? book?.coverImageUrl : null;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        gap: 64,
        padding: "0 80px",
        background: "#f4f1ea",
        color: "#1b1f2a",
      }}
    >
      <div
        style={{
          width: 370,
          height: 474,
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: 32,
          background: style.background,
          color: style.ink,
          boxShadow: "0 24px 48px -16px rgb(0 0 0 / 0.45)",
          position: "relative",
        }}
      >
        {image && (
          // biome-ignore lint/performance/noImgElement: ImageResponse draws plain elements
          <img
            src={image}
            alt=""
            width={370}
            height={474}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              objectFit: "cover",
            }}
          />
        )}
        {!image && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 16,
              borderTop: `3px solid ${style.accent}`,
              paddingTop: 20,
            }}
          >
            <div style={{ fontSize: 40, fontWeight: 700, lineHeight: 1.05 }}>
              {title}
            </div>
            <div
              style={{
                fontSize: 16,
                letterSpacing: 4,
                textTransform: "uppercase",
              }}
            >
              {author}
            </div>
          </div>
        )}
      </div>
      <div
        style={{ display: "flex", flexDirection: "column", gap: 20, flex: 1 }}
      >
        <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.05 }}>
          {title}
        </div>
        <div
          style={{
            fontSize: 24,
            letterSpacing: 6,
            textTransform: "uppercase",
            opacity: 0.7,
          }}
        >
          {author}
        </div>
        <div style={{ marginTop: 40, fontSize: 22, opacity: 0.55 }}>
          blklight.dev
        </div>
      </div>
    </div>,
    size,
  );
}
