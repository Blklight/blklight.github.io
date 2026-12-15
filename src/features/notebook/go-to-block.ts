/** Scrolls to the nth block of the open page: what the right drawer lists points at blocks by position. */
export const goToBlock = (index: number) =>
  document
    .querySelector('[data-testid="editor-content"] .ProseMirror')
    ?.children[index]?.scrollIntoView({ behavior: "smooth", block: "center" });
