import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteChrome } from "@/components/site-chrome";
import { cn } from "@/lib/utils";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CareSync — Book Verified Specialists at Fouad Al-Khateeb Hospital, Cox's Bazar",
    template: "%s · CareSync",
  },
  description:
    "CareSync is the telehealth and specialist booking platform for Fouad Al-Khateeb Hospital, Cox's Bazar. Find verified cardiologists, neurologists, pediatricians and more — book in-person or online consultations, pay securely and receive digital prescriptions.",
  keywords: [
    "CareSync",
    "Fouad Al-Khateeb Hospital",
    "Cox's Bazar",
    "doctor appointment",
    "telehealth Bangladesh",
    "online consultation",
  ],
  authors: [{ name: "CareSync" }],
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f5ef" },
    { media: "(prefers-color-scheme: dark)", color: "#071b19" },
  ],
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
      className={cn("antialiased", manrope.variable, fraunces.variable, "font-sans")}
    >
      <body>
        <Providers>
          <SiteChrome>{children}</SiteChrome>
        </Providers>
      </body>
    </html>
  );
}
