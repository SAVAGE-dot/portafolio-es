import { Hanken_Grotesk, Instrument_Serif } from "next/font/google";

export const aurenDisplay = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-auren-display",
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

export const aurenText = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-auren-text",
  weight: ["400", "500", "600"],
  display: "swap",
});
