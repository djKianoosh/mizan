'use client';

import React, { useState } from 'react';
import Image, { StaticImageData } from 'next/image';
import { Compass } from 'lucide-react';
import plateStillTea from '@/src/assets/images/plate_still_tea_1796215729898.jpg';
import plateInkBalance from '@/src/assets/images/plate_ink_balance_1796215730510.jpg';
import plateCourtyardLight from '@/src/assets/images/plate_courtyard_light_1796215728997.jpg';

export type PlateKey = 'still-tea' | 'ink-balance' | 'courtyard-light';

const PLATES: Record<
  PlateKey,
  { src: StaticImageData; alt: string; defaultCaption: string; aspect: string }
> = {
  'still-tea': {
    src: plateStillTea,
    alt: 'Matte celadon teacup resting beside a dark river stone on cool pale limestone in morning window light',
    defaultCaption: 'Plate I — Stillness beside weight.',
    aspect: 'aspect-[4/3]',
  },
  'ink-balance': {
    src: plateInkBalance,
    alt: 'Slate inkstone, bamboo brush, and antique brass plumb resting on pale archival paper',
    defaultCaption: 'Plate II — Measure, plumb, and quiet attention.',
    aspect: 'aspect-[16/9]',
  },
  'courtyard-light': {
    src: plateCourtyardLight,
    alt: 'Morning light passing through a minimalist limestone archway over a still reflecting basin',
    defaultCaption: 'Plate III — Open threshold and quiet reflection.',
    aspect: 'aspect-[4/3]',
  },
};

interface EditorialPlateProps {
  plate: PlateKey;
  caption?: string;
  priority?: boolean;
  className?: string;
}

export default function EditorialPlate({
  plate,
  caption,
  priority = false,
  className = '',
}: EditorialPlateProps) {
  const [failed, setFailed] = useState(false);
  const config = PLATES[plate];

  return (
    <figure className={`w-full ${className}`}>
      <div
        className={`relative w-full ${config.aspect} overflow-hidden rounded-md border border-[#DCE0DC] bg-[#EAECEB]`}
      >
        {failed ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-center bg-gradient-to-br from-[#EEF0EE] to-[#DFE4E1]">
            <Compass className="w-5 h-5 text-[#1B4D3E]" aria-hidden="true" />
            <p className="font-serif text-sm italic text-[#373E3B]">
              {caption ?? config.defaultCaption}
            </p>
          </div>
        ) : (
          <Image
            src={config.src}
            alt={config.alt}
            fill
            priority={priority}
            sizes="(max-width: 768px) 100vw, 480px"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="object-cover"
          />
        )}
      </div>
      <figcaption className="mt-2 font-serif text-xs italic text-[#525A57]">
        {caption ?? config.defaultCaption}
      </figcaption>
    </figure>
  );
}
