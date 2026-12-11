/** One print texture: a GLSL block run inside main(), plus its own helpers.
 * The block sets `t` (0 ink, 1 paper) or writes `o` and returns. */
export const texture = (glsl: string, helpers = "") => ({ glsl, helpers });
