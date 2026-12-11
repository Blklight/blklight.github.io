"use client";

import dynamic from "next/dynamic";

/** Loads the WebGL renderer only when some image on the page has a print. */
export const PrintLayer = dynamic(() => import("./print-layer"), {
  ssr: false,
});
