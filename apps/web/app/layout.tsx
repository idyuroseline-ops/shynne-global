import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Serif_Georgian } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSerifGeorgian = Noto_Serif_Georgian({
  variable: "--font-serif",
  subsets: ["latin", "georgian"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "SHYNNE | Warm Bio-Digital Skincare",
  description: "Intelligent skincare guidance and climate-adaptive routine care.",
  icons: {
    icon: "/favicon.ico",
    apple: "/images/shynne-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${notoSerifGeorgian.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+Georgian:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${notoSerifGeorgian.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
