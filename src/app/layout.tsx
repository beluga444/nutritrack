import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "NutriTrack — Трекер питания",
  description: "Отслеживайте своё правильное питание каждый день",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "NutriTrack",
  },
  openGraph: {
    title: "NutriTrack — Трекер питания",
    description: "Отслеживайте своё правильное питание каждый день",
    siteName: "NutriTrack",
    type: "website",
  },
  icons: {
    icon: [{ url: "/icons/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icons/icon.svg" }],
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#10b981",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <head>
        <link rel="apple-touch-icon" href="/icons/icon.svg" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="NutriTrack" />
        {/* Telegram Web App SDK */}
        <script src="https://telegram.org/js/telegram-web-app.js" async />
      </head>
      <body className="bg-gray-50 text-slate-900 antialiased overflow-x-hidden select-none">
        <noscript>
          <div style={{ padding: 40, textAlign: "center" }}>
            <h1>NutriTrack</h1>
            <p>Для работы приложения включите JavaScript</p>
          </div>
        </noscript>
        {children}
      </body>
    </html>
  );
}
