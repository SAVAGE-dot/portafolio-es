import { Barlow, Oxanium } from "next/font/google";

export const voltageDisplay = Oxanium({
  subsets: ["latin"],
  variable: "--font-voltage-display",
  weight: ["400", "600", "700"],
  display: "swap",
});

export const voltageText = Barlow({
  subsets: ["latin"],
  variable: "--font-voltage-text",
  weight: ["400", "500", "600"],
  display: "swap",
});
