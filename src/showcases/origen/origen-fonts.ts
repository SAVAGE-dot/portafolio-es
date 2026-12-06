import { Abril_Fatface, Courier_Prime } from "next/font/google";

export const origenDisplay = Abril_Fatface({
  subsets: ["latin"],
  variable: "--font-origen-display",
  weight: "400",
  display: "swap",
});

export const origenText = Courier_Prime({
  subsets: ["latin"],
  variable: "--font-origen-text",
  weight: ["400", "700"],
  display: "swap",
});
