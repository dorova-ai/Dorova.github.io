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
