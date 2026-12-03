import type { Metadata } from 'next';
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

export const metadata: Metadata = {
  title: 'Mizan — Studio for Grounded Perception',
  description:
    'A contemplative training studio for perceiving grounded possibilities, latent openings, and steady value inside ambiguous situations.',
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${plusJakarta.variable} ${ibmPlexMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#F7F8F7] text-[#171A19] font-sans antialiased selection:bg-[#1B4D3E]/15 selection:text-[#171A19]"
      >
        {children}
      </body>
    </html>
  );
}
