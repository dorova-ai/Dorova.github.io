import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DOROVA | دورووا",
  description: "دورووا؛ جایی برای خلق ایده‌های تازه با هوش مصنوعی.",
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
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
