import { Bodoni_Moda, Manrope } from "next/font/google";

export const wanderDisplay = Bodoni_Moda({
  subsets: ["latin"],
  variable: "--font-wander-display",
  style: ["normal", "italic"],
  weight: ["400", "600"],
  display: "swap",
});

export const wanderText = Manrope({
  subsets: ["latin"],
  variable: "--font-wander-text",
  weight: ["400", "500", "700"],
  display: "swap",
});
