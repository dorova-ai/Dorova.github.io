
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DOROVA | دورووا",
  description: "دورووا؛ جایی برای خلق ایده‌های تازه با هوش مصنوعی.",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon-32.png",
    apple: "/apple-touch-icon.png",
  },
  verification: {
    google: "2sB787cL-ZgbKnR0wxgSGoH3eF24g0bhJyt0Z4z4S0I",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
