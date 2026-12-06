import { Bricolage_Grotesque, DM_Sans } from "next/font/google";

export const orbitDisplay = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-orbit-display",
  weight: ["500", "700"],
  display: "swap",
});

export const orbitText = DM_Sans({
  subsets: ["latin"],
  variable: "--font-orbit-text",
  weight: ["400", "500", "700"],
  display: "swap",
});
