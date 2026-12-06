import { Lexend, Unbounded } from "next/font/google";

export const elevateDisplay = Unbounded({
  subsets: ["latin"],
  variable: "--font-elevate-display",
  weight: ["500", "800"],
  display: "swap",
});

export const elevateText = Lexend({
  subsets: ["latin"],
  variable: "--font-elevate-text",
  weight: ["400", "500", "700"],
  display: "swap",
});
