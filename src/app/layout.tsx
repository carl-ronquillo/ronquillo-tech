import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["italic", "normal"],
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://ronquillo-tech.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Carl Ronquillo | Full Stack Developer",
    template: "%s | Carl Ronquillo",
  },
  description:
    "Portfolio of Carl C. Ronquillo, a Computer Science student at Pamantasan ng Lungsod ng Pasig building full stack web applications with machine learning and LLM features.",
  openGraph: {
    type: "website",
    locale: "en_PH",
    siteName: "Carl Ronquillo",
    title: "Carl Ronquillo | Full Stack Developer",
    description:
      "Full stack web applications with machine learning and LLM features.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Carl Ronquillo | Full Stack Developer",
    description:
      "Full stack web applications with machine learning and LLM features.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050805",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geist.variable} ${geistMono.variable} ${instrumentSerif.variable}`}
    >
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[110] focus:rounded-full focus:bg-lime focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-medium focus:text-ink-950"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
