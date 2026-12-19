import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Mizan — Studio for Grounded Perception',
    short_name: 'Mizan',
    description:
      'A contemplative training studio for perceiving grounded possibilities, latent openings, and steady value inside ambiguous situations.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F6F7F4',
    theme_color: '#1B4D3E',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
