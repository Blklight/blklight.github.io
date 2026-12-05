import { Crimson_Pro } from "next/font/google";

/** The book's face, after the Oz e-book; loaded only where books are read. */
export const crimsonPro = Crimson_Pro({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-crimson",
});
