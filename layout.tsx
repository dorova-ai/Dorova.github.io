import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DOROVA — Creative Idea Studio",
  description: "استودیوی هوشمند ایده‌پردازی محتوا",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
