import { Chakra_Petch, JetBrains_Mono } from "next/font/google";

export const arkDisplay = Chakra_Petch({
  subsets: ["latin"],
  variable: "--font-ark-display",
  weight: ["500", "600", "700"],
  display: "swap",
});

export const arkText = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-ark-text",
  weight: ["400", "500", "700"],
  display: "swap",
});
