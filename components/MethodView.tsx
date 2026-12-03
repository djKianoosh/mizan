'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';
import { AMBIGUITY_TIERS, PHILOSOPHY_PILLARS } from '@/lib/curriculum';
import { AmbiguityTier } from '@/lib/types';
import EditorialPlate from './EditorialPlate';

interface MethodViewProps {
  onReturnToFloor: () => void;
}

const TIER_LIST: AmbiguityTier[] = [1, 2, 3, 4, 5];

export default function MethodView({ onReturnToFloor }: MethodViewProps) {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8 lg:py-10 space-y-12">
      {/* Editorial Header + Wide Plate */}
      <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pb-10 border-b border-[#DCE0DC]">
        <div className="lg:col-span-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-[#525A57] tracking-wide mb-2">
              Curatorial Method
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#171A19] leading-[1.15] text-balance">
              Grounded perception is a trained capacity, not a temperament.
            </h1>
            <p className="mt-4 text-[15px] leading-[1.75] text-[#373E3B] max-w-prose">
              Mizan treats the ability to discern workable openings inside
              ambiguous situations the way a craftsperson treats balance or a
              martial artist treats rooting. It strengthens through honest
              engagement with real friction—never through forced cheerfulness,
              denial of difficulty, or being handed the answer before you have
              looked.
            </p>
          </div>
          <div className="mt-6">
            <button
              type="button"
              onClick={onReturnToFloor}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-md transition-colors"
            >
              <span>Return to Training Floor</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <EditorialPlate
            plate="ink-balance"
            caption="Plate II — Measure, plumb, and quiet attention."
          />
        </div>
      </header>

      {/* Three Silent Criteria */}
      <section aria-label="Evaluation criteria">
        <h2 className="font-serif text-2xl font-medium text-[#171A19] mb-6">
          01. The Three Axes of Calibration
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#DCE0DC] rounded-md p-6">
            <h3 className="font-serif text-lg font-medium text-[#171A19]">
              Groundedness
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4A524F]">
              Does your observation connect to concrete facts present in the
              scene, rather than inventing convenient rescues or ignoring real
              constraints?
            </p>
          </div>
          <div className="bg-white border border-[#DCE0DC] rounded-md p-6">
            <h3 className="font-serif text-lg font-medium text-[#171A19]">
              Depth
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4A524F]">
              Does it reach past borrowed clichés toward a specific leverage
              point, relational opening, learning edge, or unforced move?
            </p>
          </div>
          <div className="bg-white border border-[#DCE0DC] rounded-md p-6">
            <h3 className="font-serif text-lg font-medium text-[#171A19]">
              Alignment
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4A524F]">
              Does it reflect clear-eyed composure—acknowledging tension
              honestly while remaining steady enough to act or wait wisely?
            </p>
          </div>
        </div>
      </section>

      {/* Philosophical Lineages + Plate III */}
      <section
        aria-label="Philosophical lineages"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-8 border-t border-[#DCE0DC]"
      >
        <div className="lg:col-span-7 space-y-6">
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#171A19]">
              02. Quiet Lineages Shaping the Lens
            </h2>
            <p className="mt-2 text-sm text-[#4A524F] leading-relaxed max-w-prose">
              These traditions inform the pacing and questions of the studio
              without ever becoming lectures or doctrine.
            </p>
          </div>

          <div className="divide-y divide-[#DCE0DC] border-t border-b border-[#DCE0DC]">
            {PHILOSOPHY_PILLARS.map((pillar) => (
              <div key={pillar.title} className="py-5">
                <div className="flex flex-wrap items-baseline gap-2">
                  <h3 className="font-serif text-lg font-medium text-[#171A19]">
                    {pillar.title}
                  </h3>
                  <span className="text-xs text-[#525A57]">
                    · {pillar.tradition}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#373E3B] max-w-prose">
                  {pillar.summary}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <EditorialPlate
            plate="courtyard-light"
            caption="Plate III — Open threshold and quiet reflection."
          />
        </div>
      </section>

      {/* Ambiguity Load Spectrum */}
      <section
        aria-label="Ambiguity spectrum"
        className="pt-8 border-t border-[#DCE0DC]"
      >
        <h2 className="font-serif text-2xl font-medium text-[#171A19] mb-6">
          03. The Five Tiers of Ambiguity
        </h2>
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {TIER_LIST.map((tier) => (
            <li
              key={tier}
              className="bg-white border border-[#DCE0DC] rounded-md p-5"
            >
              <span className="font-mono text-xs text-[#1B4D3E] font-medium">
                Tier {AMBIGUITY_TIERS[tier].numeral}
              </span>
              <h3 className="mt-1 font-serif text-base font-medium text-[#171A19]">
                {AMBIGUITY_TIERS[tier].name}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#525A57]">
                {AMBIGUITY_TIERS[tier].description}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
