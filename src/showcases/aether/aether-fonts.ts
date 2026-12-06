import { Figtree, Syne } from "next/font/google";

export const aetherDisplay = Syne({
  subsets: ["latin"],
  variable: "--font-aether-display",
  weight: ["500", "700", "800"],
  display: "swap",
});

export const aetherText = Figtree({
  subsets: ["latin"],
  variable: "--font-aether-text",
  weight: ["400", "500", "600"],
  display: "swap",
});
