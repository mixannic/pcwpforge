import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: {
    default: "PC Wallpaper Forge - Каталог обоев",
    template: "%s | PC Wallpaper Forge",
  },
  description: "Современный каталог высококачественных обоев для ПК и мобильных устройств. Бесплатные обои с рейтингом, тегами и категориями.",
  keywords: ["wallpapers", "обои", "desktop wallpapers", "mobile wallpapers", "free wallpapers", "фоны", "каталог обоев"],
  authors: [{ name: "PC Wallpaper Forge" }],
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: [
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
  },
  openGraph: {
    title: "PC Wallpaper Forge - Каталог обоев",
    description: "Современный каталог высококачественных обоев для ПК и мобильных устройств",
    type: "website",
    locale: "ru_RU",
  },
  twitter: {
    card: "summary_large_image",
    title: "PC Wallpaper Forge",
    description: "Каталог обоев для ПК и мобильных устройств",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#9333ea" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className={`${inter.variable} font-sans antialiased bg-background text-foreground min-h-screen`}>
        <Providers>
          {children}
          <Toaster />
          <Sonner position="bottom-right" />
        </Providers>
      </body>
    </html>
  );
}
