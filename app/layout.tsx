import type { Metadata, Viewport } from 'next';
import { Fraunces, Plus_Jakarta_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
  weight: ['400', '500', '600'],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
  weight: ['400', '500'],
});

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F6F7F4' },
    { media: '(prefers-color-scheme: dark)', color: '#121614' },
  ],
};

export const metadata: Metadata = {
  title: 'Mizan — Studio for Grounded Perception',
  description:
    'A contemplative training studio for perceiving grounded possibilities, latent openings, and steady value inside ambiguous situations.',
  appleWebApp: {
    capable: true,
    title: 'Mizan',
    statusBarStyle: 'default',
  },
  openGraph: {
    title: 'Mizan — Studio for Grounded Perception',
    description:
      'A contemplative training studio for perceiving grounded possibilities, latent openings, and steady value inside ambiguous situations.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mizan — Studio for Grounded Perception',
    description:
      'A contemplative training studio for perceiving grounded possibilities, latent openings, and steady value inside ambiguous situations.',
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('mizan.theme');var t=s==='dark'||s==='light'?s:(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme='light';}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${plusJakarta.variable} ${ibmPlexMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-canvas text-ink font-sans antialiased"
      >
        {children}
      </body>
    </html>
  );
}
