import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Premium Car Detail Experience",
  description:
    "Premium 360° car exploration experience with carousel, viewer, and calculator.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#f7f7fb] text-[#1a1523] antialiased">
        {children}
      </body>
    </html>
  );
}
