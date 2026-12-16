import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getSiteUrl, PUBLICATION } from "@/lib/constants";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${PUBLICATION.name} — Digital Edition & News`,
    template: `%s | ${PUBLICATION.name}`,
  },
  description:
    "Official digital edition, interactive e-paper, and regional news platform for The Kurnool Herald, an English daily published from Kurnool, Andhra Pradesh.",
  applicationName: PUBLICATION.name,
  manifest: "/manifest.webmanifest",
  alternates: {
    types: {
      "application/rss+xml": "/rss.xml",
    },
  },
  openGraph: {
    type: "website",
    siteName: PUBLICATION.name,
    locale: "en_IN",
    title: `${PUBLICATION.name} — Digital Edition & E-Paper`,
    description:
      "Read today's Kurnool Herald e-paper, browse regional & national reporting, and share branded clippings.",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1014" },
  ],
  width: "device-width",
  initialScale: 1,
};

const themeInitScript = `
(function(){
  try {
    var t = localStorage.getItem('tkh-theme');
    if (t === 'light' || t === 'dark') {
      document.documentElement.setAttribute('data-theme', t);
    }
  } catch(e){}
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
      navigator.serviceWorker.register('/sw.js').catch(function(){});
    });
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@400;600;700&family=UnifrakturMaguntia&display=swap"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-dvh flex flex-col bg-paper text-ink antialiased">
        <a
          href="#main-content"
          className="visually-hidden fixed top-3 left-3 z-50 rounded bg-ink px-4 py-2 text-sm font-semibold text-paper shadow-lg"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
