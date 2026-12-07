import { Archivo, Space_Mono } from "next/font/google";

/** Variable width and weight: the kinetic headline animates both axes. */
export const pulseDisplay = Archivo({
  subsets: ["latin"],
  variable: "--font-pulse-display",
  axes: ["wdth"],
  display: "swap",
});

export const pulseText = Space_Mono({
  subsets: ["latin"],
  variable: "--font-pulse-text",
  weight: ["400", "700"],
  display: "swap",
});
