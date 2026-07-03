import type { Metadata } from "next";
import { Space_Grotesk, Inter, IBM_Plex_Mono, Atkinson_Hyperlegible } from "next/font/google";
import "./globals.css";
import CustomCursor from "@/components/CustomCursor";

const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const dyslexic = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-dyslexic",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Plainly — Confusing text, made clear",
  description:
    "Plainly rewrites dense medical, legal, and government text into plain language anyone can understand, with read-aloud and accessibility tools built in.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${display.variable} ${body.variable} ${mono.variable} ${dyslexic.variable} font-body antialiased`}
      >
        <CustomCursor />
        {children}
      </body>
    </html>
  );
}
