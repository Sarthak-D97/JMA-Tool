import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import "./globals.css";

const font = Hanken_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font" });

export const metadata: Metadata = {
  title: { default: "Fresher Index", template: "%s | Fresher Index" },
  description: "The job roles and skills employers in India want from freshers, updated every Friday.",
  robots: { index: false }, // an internal tool; keep it out of search results
};
export const viewport: Viewport = { themeColor: "#0b2b3a" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={font.variable}>
      <body>{children}</body>
    </html>
  );
}
