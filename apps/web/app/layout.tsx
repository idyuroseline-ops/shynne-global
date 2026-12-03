import type { Metadata } from "next";
import Script from "next/script";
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
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://shynne.app"),
  title: {
    default: "Shynne | AI Skincare Scanner & Tracker for Melanin-Rich Skin",
    template: "%s | SHYNNE",
  },
  description:
    "AI skincare app for dark and melanin-rich skin. Check skincare ingredients, track hyperpigmentation and dark spot progress, build routines, and adapt care to your local climate.",
  keywords: [
    "SHYNNE",
    "ai skincare app for dark skin",
    "skincare ingredient scanner app",
    "skincare ingredient checker for black skin",
    "skincare routine tracker before and after",
    "track hyperpigmentation progress app",
    "pore clogging ingredient checker",
    "ai skin scanner for melanin rich skin",
    "personalized skincare routine app for african skin",
    "skincare product clash checker",
    "ai beauty tech for skin of color",
    "melanin rich skin care",
    "african skin routine tracker",
    "post-inflammatory hyperpigmentation treatment dark skin",
    "damaged skin barrier melanin rich skin",
    "uneven skin tone remedies for black women",
    "melasma treatment for deep skin tones",
    "best acids for black skin",
    "best sunscreen for black skin no white cast",
    "skincare routine for black skin in cold weather",
    "humid climate acne dark skin",
    "skin cycling for melanin rich skin",
    "how to track skin progress in photos accurately",
    "dark spot progress tracker",
    "skincare routine builder",
    "climate-adaptive skincare",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://shynne.app",
    siteName: "SHYNNE",
    title: "Shynne | AI Skincare Scanner & Tracker for Melanin-Rich Skin",
    description:
      "Check skincare ingredients, track hyperpigmentation and dark spot progress, and build a climate-adaptive routine for melanin-rich and African skin.",
    images: [
      {
        url: "/images/hero-model.jpg",
        width: 1200,
        height: 630,
        alt: "Shynne AI skincare and progress tracker for melanin-rich skin",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shynne | AI Skincare Scanner & Tracker for Melanin-Rich Skin",
    description:
      "Check skincare ingredients, track hyperpigmentation progress, and build a climate-adaptive routine for melanin-rich skin.",
    images: ["/images/hero-model.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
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
  const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "SHYNNE",
    url: "https://shynne.app",
    applicationCategory: "HealthApplication",
    operatingSystem: "Web",
    description:
      "Personalized skincare guidance, routine tracking, and climate-adaptive skin intelligence built for African and melanin-rich skin.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
        {gaMeasurementId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaMeasurementId}', { page_path: window.location.pathname });
              `}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
