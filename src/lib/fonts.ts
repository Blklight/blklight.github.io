import { Crimson_Pro } from "next/font/google";

/** The serif face: articles' "serif" typography and the books. */
export const crimsonPro = Crimson_Pro({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-crimson",
});
