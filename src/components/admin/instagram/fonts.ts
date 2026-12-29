import { Archivo, Kaushan_Script } from "next/font/google";

const wide = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-wide", display: "swap" });
const script = Kaushan_Script({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-script", display: "swap" });

export const posterFonts = `${wide.variable} ${script.variable}`;
