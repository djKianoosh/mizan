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
      <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pb-10 border-b border-line">
        <div className="lg:col-span-6 flex flex-col justify-between">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-ink leading-[1.15] text-balance">
              Grounded perception is a trained capacity, not a temperament.
            </h1>
            <p className="mt-4 text-[15px] leading-[1.78] text-ink-secondary max-w-[65ch]">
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
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-accent-fg bg-accent-solid hover:bg-accent-solid-hover rounded-full transition-colors"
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
        <h2 className="font-serif text-2xl font-medium text-ink mb-6">
          The Three Axes of Calibration
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-surface border border-line rounded-xl p-6">
            <h3 className="font-serif text-lg font-medium text-ink">
              Groundedness
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Does your observation connect to concrete facts present in the
              scene, rather than inventing convenient rescues or ignoring real
              constraints?
            </p>
          </div>
          <div className="bg-surface border border-line rounded-xl p-6">
            <h3 className="font-serif text-lg font-medium text-ink">Depth</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Does it reach past borrowed clichés toward a specific leverage
              point, relational opening, learning edge, or unforced move?
            </p>
          </div>
          <div className="bg-surface border border-line rounded-xl p-6">
            <h3 className="font-serif text-lg font-medium text-ink">
              Alignment
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Does it reflect clear-eyed composure—acknowledging tension
              honestly while remaining steady enough to act or wait wisely?
            </p>
          </div>
        </div>
      </section>

      {/* Philosophical Lineages + Plate III */}
      <section
        aria-label="Philosophical lineages"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-8 border-t border-line"
      >
        <div className="lg:col-span-7 space-y-6">
          <div>
            <h2 className="font-serif text-2xl font-medium text-ink">
              Quiet Lineages Shaping the Lens
            </h2>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed max-w-[65ch]">
              These traditions inform the pacing and questions of the studio
              without ever becoming lectures or doctrine.
            </p>
          </div>

          <div className="divide-y divide-line border-t border-b border-line">
            {PHILOSOPHY_PILLARS.map((pillar) => (
              <div key={pillar.title} className="py-5">
                <div className="flex flex-wrap items-baseline gap-2">
                  <h3 className="font-serif text-lg font-medium text-ink">
                    {pillar.title}
                  </h3>
                  <span className="text-xs text-ink-muted">
                    · {pillar.tradition}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary max-w-[65ch]">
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
        className="pt-8 border-t border-line"
      >
        <h2 className="font-serif text-2xl font-medium text-ink mb-6">
          The Five Tiers of Ambiguity
        </h2>
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {TIER_LIST.map((tier) => (
            <li
              key={tier}
              className="bg-surface border border-line rounded-xl p-5"
            >
              <span className="font-mono text-xs text-accent font-medium">
                Tier {AMBIGUITY_TIERS[tier].numeral}
              </span>
              <h3 className="mt-1.5 font-serif text-base font-medium text-ink">
                {AMBIGUITY_TIERS[tier].name}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                {AMBIGUITY_TIERS[tier].description}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
