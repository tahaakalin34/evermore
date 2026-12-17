import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "EVERMORE — a little universe for two",
  description:
    "A scroll-driven romantic art experience: two ASCII flowers, a locked gaze, a cosmic connection, an endless dance — and a no-login studio to create your own.",
  applicationName: "EVERMORE",
  openGraph: {
    title: "EVERMORE — a little universe for two",
    description: "Two souls, one little universe. Scroll the story, then create yours.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#060509",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${jetbrainsMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}