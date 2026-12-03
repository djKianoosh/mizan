'use client';

import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import {
  AMBIGUITY_TIERS,
  MASTERY_DEGREES,
  SCALE_META,
} from '@/lib/curriculum';
import {
  AmbiguityTier,
  DegreeProgress,
  RangeCell,
  ScaleType,
  StudyRecord,
  TriadScores,
} from '@/lib/types';
import RangeMatrix from './RangeMatrix';
import TriadDiagram from './TriadDiagram';

interface RangeBalanceViewProps {
  studies: StudyRecord[];
  triadScores: TriadScores;
  degreeProgress: DegreeProgress;
  currentTier: AmbiguityTier;
  activeScale: ScaleType;
  rangeCells: RangeCell[];
  onPracticeScale: (scale: ScaleType) => void;
  onOpenLedgerStudy: (studyId: string) => void;
}

export default function RangeBalanceView({
  studies,
  triadScores,
  degreeProgress,
  currentTier,
  activeScale,
  rangeCells,
  onPracticeScale,
  onOpenLedgerStudy,
}: RangeBalanceViewProps) {
  const [selectedCell, setSelectedCell] = useState<RangeCell | null>(null);

  const selectedStudies = selectedCell
    ? studies.filter((s) => selectedCell.studyIds.includes(s.id))
    : [];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8 lg:py-10 space-y-10">
      <header className="pb-6 border-b border-[#DCE0DC] max-w-2xl">
        <p className="text-xs font-medium text-[#525A57] tracking-wide mb-2">
          Calibration &amp; Range
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#171A19] leading-tight text-balance">
          Strength grows through varied load, not repetition.
        </h1>
        <p className="mt-3 text-sm sm:text-[15px] text-[#4A524F] leading-relaxed">
          Track how steadily your perception holds across all four scales of
          experience and five tiers of ambiguity. Choose any scale below to
          direct your next study intentionally.
        </p>
      </header>

      {/* Top Row: Triad Instrument + Interactive Range Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <section
          aria-label="Triad balance detail"
          className="lg:col-span-5 bg-white border border-[#DCE0DC] rounded-md p-6 sm:p-8 flex flex-col justify-between"
        >
          <div>
            <h2 className="font-serif text-xl font-medium text-[#171A19]">
              Perception Triad
            </h2>
            <p className="mt-1 text-xs text-[#525A57] leading-relaxed">
              Evaluated silently across Groundedness, Depth, and Alignment after
              each completed study.
            </p>
            <div className="mt-6">
              <TriadDiagram
                scores={triadScores}
                caption={
                  studies.length === 0
                    ? 'Complete your first study on the Training Floor to establish your baseline.'
                    : `Weighted across ${studies.length} completed ${studies.length === 1 ? 'study' : 'studies'}.`
                }
              />
            </div>
          </div>

          <dl className="mt-6 pt-5 border-t border-[#EBEEEC] space-y-2.5 text-xs">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-[#525A57]">Current Adaptive Load</dt>
              <dd className="font-medium text-[#171A19]">
                Tier {AMBIGUITY_TIERS[currentTier].numeral} —{' '}
                {AMBIGUITY_TIERS[currentTier].name}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-[#525A57]">Scales Practiced</dt>
              <dd className="font-mono tabular-nums font-medium text-[#171A19]">
                {new Set(studies.map((s) => s.scenario.scale)).size} / 4
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-[#525A57]">Refined Studies</dt>
              <dd className="font-mono tabular-nums font-medium text-[#8C6229]">
                {studies.filter((s) => s.refined).length} of {studies.length}
              </dd>
            </div>
          </dl>
        </section>

        <section
          aria-label="Scale and ambiguity matrix"
          className="lg:col-span-7 bg-white border border-[#DCE0DC] rounded-md p-6 sm:p-8 flex flex-col justify-between"
        >
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
              <div>
                <h2 className="font-serif text-xl font-medium text-[#171A19]">
                  Range Matrix
                </h2>
                <p className="mt-1 text-xs text-[#525A57]">
                  Select any completed stone to review its studies, or select
                  Practice to steer your next scenario.
                </p>
              </div>
            </div>

            <RangeMatrix
              cells={rangeCells}
              activeScale={activeScale}
              activeTier={currentTier}
              onSelectCell={(cell) => setSelectedCell(cell)}
              onPracticeScale={onPracticeScale}
            />
          </div>

          {selectedCell && selectedStudies.length > 0 && (
            <div className="mt-6 pt-5 border-t border-[#EBEEEC]">
              <p className="text-xs font-medium text-[#171A19] mb-2.5">
                {SCALE_META[selectedCell.scale].label} · Tier{' '}
                {AMBIGUITY_TIERS[selectedCell.tier].numeral} (
                {selectedStudies.length}{' '}
                {selectedStudies.length === 1 ? 'study' : 'studies'})
              </p>
              <ul className="divide-y divide-[#EBEEEC]">
                {selectedStudies.map((st) => (
                  <li
                    key={st.id}
                    className="py-2 flex items-center justify-between gap-4 text-sm"
                  >
                    <div className="min-w-0">
                      <span className="font-mono tabular-nums text-xs text-[#525A57] mr-2">
                        {String(st.scenario.studyNumber).padStart(2, '0')}
                      </span>
                      <span className="text-[#171A19] font-medium truncate">
                        {st.scenario.title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenLedgerStudy(st.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4D3E] hover:text-[#113328] whitespace-nowrap shrink-0"
                    >
                      <span>Open in Ledger</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      {/* The Five Practice Degrees */}
      <section
        aria-label="Practice degrees"
        className="bg-white border border-[#DCE0DC] rounded-md p-6 sm:p-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-5 border-b border-[#EBEEEC]">
          <div>
            <h2 className="font-serif text-xl font-medium text-[#171A19]">
              The Five Degrees of Steadiness
            </h2>
            <p className="mt-1 text-xs text-[#525A57]">
              Progression reflects demonstrated breadth, refinement, and
              grounded calibration—never volume alone.
            </p>
          </div>
          <span className="text-xs font-medium text-[#1B4D3E]">
            Current: {degreeProgress.current.title}
          </span>
        </div>

        <ol className="mt-6 grid grid-cols-1 md:grid-cols-5 gap-5">
          {MASTERY_DEGREES.map((deg) => {
            const isAttained = deg.rank <= degreeProgress.current.rank;
            const isCurrent = deg.rank === degreeProgress.current.rank;

            return (
              <li
                key={deg.id}
                className={`p-4 rounded-md border flex flex-col justify-between ${
                  isCurrent
                    ? 'border-[#1B4D3E] bg-[#F7FAF8]'
                    : isAttained
                      ? 'border-[#DCE0DC] bg-white'
                      : 'border-[#EBEEEC] bg-[#FAFBF9]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-mono tabular-nums text-[#525A57]">
                      0{deg.rank}
                    </span>
                    {isAttained && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1B4D3E]">
                        <Check className="w-3 h-3" aria-hidden="true" />
                        {isCurrent ? 'Current' : 'Attained'}
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif text-base font-medium text-[#171A19]">
                    {deg.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#525A57] leading-relaxed">
                    {deg.description}
                  </p>
                </div>

                <p className="mt-4 pt-3 border-t border-[#EBEEEC] font-mono tabular-nums text-[11px] text-[#525A57]">
                  {deg.minStudies === 0
                    ? 'Starting stance'
                    : `${deg.minStudies} studies · ${deg.minRefined} refined · ${deg.minAverageScore.toFixed(1)} avg`}
                </p>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
