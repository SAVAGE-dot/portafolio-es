import { Inter, Playfair_Display } from "next/font/google";

export const monographDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-monograph-display",
  weight: ["400", "700", "900"],
  style: ["normal", "italic"],
  display: "swap",
});

export const monographText = Inter({
  subsets: ["latin"],
  variable: "--font-monograph-text",
  weight: ["400", "500", "600"],
  display: "swap",
});
