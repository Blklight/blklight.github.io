export type ImageTexture = "grain" | "veil";

export const IMAGE_TEXTURES: ImageTexture[] = ["grain", "veil"];

/** Texture layers over an image: `grain` is .background-texture, `veil` is .texture-item; both can stack. */
export function ImageTextures({
  textures,
}: {
  textures?: readonly string[] | null;
}) {
  return (
    <>
      {textures?.includes("grain") && (
        <div
          aria-hidden
          className="background-texture pointer-events-none absolute inset-0"
        />
      )}
      {textures?.includes("veil") && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="texture-item size-full" />
        </div>
      )}
    </>
  );
}
