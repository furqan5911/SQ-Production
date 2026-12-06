import type { Metadata } from "next";
import { Syne, Space_Mono } from "next/font/google";
import "./globals.css";
import LenisProvider from "@/components/LenisProvider";
import LoadingScreen from "@/components/LoadingScreen";
import ChatBubble from "@/components/ChatBubble";
import WhatsAppButton from "@/components/WhatsAppButton";
import CursorTrail from "@/components/CursorTrail";
import QuoteModal from "@/components/QuoteModal";
import AmbientGlow from "@/components/AmbientGlow";
import { SITE_URL } from "@/lib/constants";

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

const title = "SQ Productions — Cinematic Content Production Agency";
const description =
  "We craft commercials, corporate videos, and social ads that spark engagement. From concept to final cut.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: title,
    template: "%s — SQ Productions",
  },
  description,
  openGraph: {
    title,
    description,
    url: SITE_URL,
    siteName: "SQ Productions",
    images: [{ url: "/icon.png" }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/icon.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${syne.variable} ${spaceMono.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-bg text-text antialiased">
        <AmbientGlow />
        <LoadingScreen />
        {/* Horizontal-overflow clipping (e.g. for off-screen marquee/sweep
            animations) scoped to this wrapper instead of html/body — putting
            it on the root elements breaks position:sticky site-wide. */}
        <div className="overflow-x-clip">
          <LenisProvider>{children}</LenisProvider>
        </div>
        <ChatBubble />
        <WhatsAppButton />
        <QuoteModal />
        <CursorTrail />
      </body>
    </html>
  );
}
