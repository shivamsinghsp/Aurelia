import type { Metadata, Viewport } from 'next';
import { DM_Sans, Playfair_Display, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-playfair-display',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Aurelia Reserve Collection | Twelve Years of Craft',
  description:
    'Experience the extraordinary. Twelve years in French oak. A lifetime of craft. Customize and explore the Aurelia Reserve Collection in interactive 3D.',
  keywords: ['whisky', 'reserve', 'collection', 'aged', 'craft', 'distillery', 'speyside', '3d'],
  authors: [{ name: 'Aurelia Distillery' }],
  openGraph: {
    title: 'Aurelia Reserve Collection',
    description: 'Twelve years in oak. A lifetime of craft.',
    type: 'website',
    siteName: 'Aurelia',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Aurelia Reserve Collection',
    description: 'Twelve years in oak. A lifetime of craft.',
  },
  robots: 'index, follow',
};

export const viewport: Viewport = {
  themeColor: '#f4efe6',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`scroll-smooth ${dmSans.variable} ${playfairDisplay.variable} ${jetbrainsMono.variable}`}
    >
      <body
        className="font-sans antialiased bg-[#f4efe6] text-[#211914] overflow-x-hidden"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
