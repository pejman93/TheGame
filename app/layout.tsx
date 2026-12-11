import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const description =
  "Send a birthday gift that turns into a game. A mysterious invitation, your voice turning creepy, inside jokes, fake breaking news, and a happy-birthday ending they'll never forget. Free, no app, ready in 3 minutes.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "The Game: birthday prank games you send as a link",
    template: "%s · The Game",
  },
  description,
  applicationName: SITE_NAME,
  keywords: [
    "birthday prank",
    "birthday prank link",
    "online birthday surprise",
    "funny birthday surprise",
    "birthday prank for friends",
    "birthday surprise for girlfriend",
    "birthday surprise for boyfriend",
    "prank game",
    "virtual birthday surprise",
    "personalized birthday message",
  ],
  category: "games",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: "The Game: a birthday gift with a twist",
    description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "The Game: a birthday gift with a twist",
    description,
  },
  ...(process.env.GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0a09",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
