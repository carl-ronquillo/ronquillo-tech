import type { Metadata, Viewport } from "next";
import {
  Plus_Jakarta_Sans,
  Hanken_Grotesk,
  IBM_Plex_Mono,
} from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const hankenGrotesk = Hanken_Grotesk({
  variable: "--font-hanken-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://ronquillo-tech.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Carl C. Ronquillo | Full Stack Developer",
    template: "%s | Carl C. Ronquillo",
  },
  description:
    "Portfolio of Carl C. Ronquillo, a Computer Science student at Pamantasan ng Lungsod ng Pasig building full stack web applications with machine learning and LLM features.",
  openGraph: {
    type: "website",
    locale: "en_PH",
    siteName: "Ronquillo Tech",
    title: "Carl C. Ronquillo | Full Stack Developer",
    description:
      "Full stack web applications with machine learning and LLM features.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Carl C. Ronquillo | Full Stack Developer",
    description:
      "Full stack web applications with machine learning and LLM features.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#070E24",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${hankenGrotesk.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-dvh flex flex-col bg-navy-950 text-cream-50 font-sans antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-amber focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-medium focus:text-navy-950"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
