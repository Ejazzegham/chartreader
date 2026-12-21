import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SITE_URL, SITE_NAME } from '../site/routes';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: '%s | ' + SITE_NAME },
  applicationName: SITE_NAME,
  icons: { icon: [{ url: '/favicon-32x32.png', sizes: '32x32' }, { url: '/favicon-16x16.png', sizes: '16x16' }], apple: '/apple-touch-icon.png' },
  openGraph: { siteName: SITE_NAME, type: 'website', images: ['/icon-512.png'] },
  twitter: { card: 'summary' },
  other: { 'google-adsense-account': 'ca-pub-1965293257429442' }, // lets Google AdSense verify the site
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#080B12' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Newsreader:ital,opsz,wght@0,6..72,500;0,6..72,600;1,6..72,500&display=swap" rel="stylesheet" />
        {/* AdSense: this tag is in the HTML the server sends, so Google's crawler finds it on every page */}
        <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1965293257429442" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
