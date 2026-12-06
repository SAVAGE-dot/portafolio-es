import { Cormorant_Garamond, Jost } from "next/font/google";

export const noraSans = Jost({
  subsets: ["latin"],
  variable: "--font-nora-sans",
  weight: ["300", "400", "500"],
  display: "swap",
});

export const noraSerif = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-nora-serif",
  weight: ["400", "500"],
  style: ["italic"],
  display: "swap",
});
