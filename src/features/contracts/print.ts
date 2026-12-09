/**
 * Print: the paper is the page. No page margin, no frame; the sheet's padding
 * repeats on every page (clone), and flat tones replace tiled textures, which
 * show seams in PDFs. Backgrounds print without "Background graphics"
 * (print-color-adjust). Contracts are printed on pure white paper, page
 * included, so a margin the browser keeps does not show.
 */
export const CONTRACT_PRINT_CSS = `@media print {
  @page { size: A4; margin: 0; }
  html, .contract-paper { background: #fff !important; }
  html, html * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body, .main-background { background: transparent !important; }
  .main-background { padding: 0 !important; min-height: 0 !important; }
  [data-sonner-toaster] { display: none; }
  .contract-paper { border: 0 !important; overflow: visible !important; }
  .contract-sheet { padding: 16mm 18mm !important; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
  .contract-paper .background-texture { background-image: none !important; }
}`;
