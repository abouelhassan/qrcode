import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "منشئ كود QR للبزنس كارد | مجاني وسريع",
  description: "أداة مجانية لإنشاء كود QR احترافي للبزنس كارد. أدخل معلومات الاتصال الخاصة بك واحصل على كود QR عالي الجودة فورياً. يدعم جميع أحجام التنزيل.",
  keywords: [
    "كود QR", 
    "بزنس كارد", 
    "بطاقة عمل رقمية", 
    "vCard", 
    "معلومات الاتصال", 
    "QR code generator",
    "business card maker",
    "بطاقة عمل احترافية",
    "كود QR مجاني",
    "تحميل كود QR"
  ],
  authors: [{ name: "Ahmed Abou EL Hassan" }],
  creator: "Ahmed Abou EL Hassan",
  publisher: "Ahmed Abou EL Hassan",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://localhost:3000'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "منشئ كود QR للبزنس كارد | مجاني وسريع",
    description: "أداة مجانية لإنشاء كود QR احترافي للبزنس كارد. أدخل معلومات الاتصال الخاصة بك واحصل على كود QR عالي الجودة فورياً.",
    url: 'https://localhost:3000',
    siteName: 'منشئ كود QR للبزنس كارد',
    type: 'website',
    locale: 'ar_AR',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'منشئ كود QR للبزنس كارد',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'منشئ كود QR للبزنس كارد | مجاني وسريع',
    description: 'أداة مجانية لإنشاء كود QR احترافي للبزنس كارد. أدخل معلومات الاتصال الخاصة بك واحصل على كود QR عالي الجودة فورياً.',
    images: ['/og-image.jpg'],
    creator: '@A_Abouelhassan',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'google-site-verification-code',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'منشئ كود QR للبزنس كارد',
    description: 'أداة مجانية لإنشاء كود QR احترافي للبزنس كارد. أدخل معلومات الاتصال الخاصة بك واحصل على كود QR عالي الجودة فورياً.',
    url: 'https://localhost:3000',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Any',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    creator: {
      '@type': 'Person',
      name: 'Ahmed Abou EL Hassan',
      url: 'https://www.x.com/A_Abouelhassan',
    },
    featureList: [
      'إنشاء كود QR مجاني',
      'دعم vCard',
      'تحميل بجودة عالية',
      'أحجام متعددة',
      'واجهة سهلة الاستخدام',
    ],
  };

  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#2749F5" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
