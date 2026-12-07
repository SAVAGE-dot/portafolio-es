import { Big_Shoulders, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";

export const nexlogDisplay = Big_Shoulders({
  subsets: ["latin"],
  variable: "--font-nexlog-display",
  weight: ["700", "800", "900"],
  display: "swap",
});

export const nexlogText = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-nexlog-text",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const nexlogMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-nexlog-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});
