import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import "./globals.css";

const plex = IBM_Plex_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Wembley Park Check",
  description:
    "Check Wembley Stadium parking days, plus what's on at the OVO Arena and Boxpark.",
  applicationName: "Wembley Park",
  manifest: "/eventTracker/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Wembley Park",
  },
  icons: {
    icon: [
      {
        url: "/eventTracker/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/eventTracker/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    apple: [{ url: "/eventTracker/apple-touch-icon.png", sizes: "192x192" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0f6b45",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${plex.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans text-ink">
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
