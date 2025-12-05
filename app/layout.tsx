import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Car360 Viewer - Premium Car Detail Experience",
  description:
    "Explore cars in stunning 360° detail with our interactive viewer. Features include image carousel, 360° rotation, EMI calculator, and comprehensive car specifications.",
  keywords: [
    "car viewer",
    "360 degree car view",
    "car details",
    "car images",
    "car specs",
    "EMI calculator",
    "car gallery",
    "interactive car viewer",
  ],
  authors: [{ name: "Car360 Viewer" }],
  creator: "Car360 Viewer",
  publisher: "Car360 Viewer",
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Car360 Viewer",
    title: "Car360 Viewer - Premium Car Detail Experience",
    description:
      "Explore cars in stunning 360° detail with our interactive viewer. Features include image carousel, 360° rotation, EMI calculator, and comprehensive car specifications.",
    images: [
      {
        url: "/images/preview.png",
        width: 1200,
        height: 630,
        alt: "Car360 Viewer Preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Car360 Viewer - Premium Car Detail Experience",
    description:
      "Explore cars in stunning 360° detail with our interactive viewer.",
    images: ["/images/preview.png"],
    creator: "@car360viewer",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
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
