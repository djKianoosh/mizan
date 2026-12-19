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
  activeStudyNumber: number;
  hasUnfinishedDialogue: boolean;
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
  activeStudyNumber,
  hasUnfinishedDialogue,
  rangeCells,
  onPracticeScale,
  onOpenLedgerStudy,
}: RangeBalanceViewProps) {
  const [selectedCell, setSelectedCell] = useState<RangeCell | null>(null);
  const [pendingScale, setPendingScale] = useState<ScaleType | null>(null);

  const selectedStudies = selectedCell
    ? studies.filter((s) => selectedCell.studyIds.includes(s.id))
    : [];

  const handleRequestPracticeScale = (scale: ScaleType) => {
    if (hasUnfinishedDialogue) {
      setPendingScale(scale);
      return;
    }
    onPracticeScale(scale);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8 lg:py-10 space-y-12">
      <header className="pb-6 border-b border-line max-w-2xl">
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-ink leading-tight text-balance">
          Strength grows through varied load, not repetition.
        </h1>
        <p className="mt-3 text-sm sm:text-[15px] text-ink-secondary leading-relaxed max-w-[65ch]">
          Track how steadily your perception holds across all four scales of
          experience and five tiers of ambiguity. Choose any scale below to
          direct your next study intentionally.
        </p>
      </header>

      {/* Triad Instrument + Interactive Range Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        <section
          aria-label="Triad balance detail"
          className="lg:col-span-5 bg-surface border border-line rounded-xl p-6 sm:p-8 flex flex-col justify-between"
        >
          <div>
            <h2 className="font-serif text-xl font-medium text-ink">
              Perception Triad
            </h2>
            <p className="mt-1.5 text-xs text-ink-muted leading-relaxed">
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

          <dl className="mt-6 pt-5 border-t border-line-subtle space-y-2.5 text-xs">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-ink-muted">Current Adaptive Load</dt>
              <dd className="font-medium text-ink">
                Tier {AMBIGUITY_TIERS[currentTier].numeral} —{' '}
                {AMBIGUITY_TIERS[currentTier].name}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-ink-muted">Scales Practiced</dt>
              <dd className="font-mono tabular-nums font-medium text-ink">
                {new Set(studies.map((s) => s.scenario.scale)).size} / 4
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-ink-muted">Refined Studies</dt>
              <dd className="font-mono tabular-nums font-medium text-ochre">
                {studies.filter((s) => s.refined).length} of {studies.length}
              </dd>
            </div>
          </dl>
        </section>

        <section
          aria-label="Scale and ambiguity matrix"
          className="lg:col-span-7 bg-surface border border-line rounded-xl p-6 sm:p-8 flex flex-col justify-between"
        >
          <div>
            <div className="mb-5">
              <h2 className="font-serif text-xl font-medium text-ink">
                Range Matrix
              </h2>
              <p className="mt-1.5 text-xs text-ink-muted">
                Select any completed stone to review its studies, or select
                Practice to steer your next scenario.
              </p>
            </div>

            <RangeMatrix
              cells={rangeCells}
              activeScale={activeScale}
              activeTier={currentTier}
              onSelectCell={(cell) => setSelectedCell(cell)}
              onPracticeScale={handleRequestPracticeScale}
            />
          </div>

          {pendingScale && (
            <div
              role="alert"
              className="mt-6 pt-5 border-t border-line-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <p className="text-xs text-ink-secondary leading-relaxed">
                Switch to{' '}
                <span className="font-medium text-ink">
                  {SCALE_META[pendingScale].label}
                </span>{' '}
                and start a new study? Your unfinished exchange on Study{' '}
                {String(activeStudyNumber).padStart(2, '0')} will be replaced.
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPendingScale(null)}
                  className="px-3 py-1.5 text-xs font-medium text-ink-muted hover:text-ink border border-line rounded-full transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = pendingScale;
                    setPendingScale(null);
                    onPracticeScale(target);
                  }}
                  className="px-3.5 py-1.5 text-xs font-medium text-accent-fg bg-accent-solid hover:bg-accent-solid-hover rounded-full transition-colors"
                >
                  Switch Scale
                </button>
              </div>
            </div>
          )}

          {selectedCell && selectedStudies.length > 0 && (
            <div className="mt-6 pt-5 border-t border-line-subtle">
              <p className="text-xs font-medium text-ink mb-2.5">
                {SCALE_META[selectedCell.scale].label} · Tier{' '}
                {AMBIGUITY_TIERS[selectedCell.tier].numeral} (
                {selectedStudies.length}{' '}
                {selectedStudies.length === 1 ? 'study' : 'studies'})
              </p>
              <ul className="divide-y divide-line-subtle">
                {selectedStudies.map((st) => (
                  <li
                    key={st.id}
                    className="py-2 flex items-center justify-between gap-4 text-sm"
                  >
                    <div className="min-w-0">
                      <span className="font-mono tabular-nums text-xs text-ink-muted mr-2">
                        {String(st.scenario.studyNumber).padStart(2, '0')}
                      </span>
                      <span className="text-ink font-medium truncate">
                        {st.scenario.title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenLedgerStudy(st.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover whitespace-nowrap shrink-0"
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

      {/* The Five Practice Degrees (un-nested grid directly on canvas) */}
      <section aria-label="Practice degrees" className="space-y-5 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-line">
          <div>
            <h2 className="font-serif text-2xl font-medium text-ink">
              The Five Degrees of Steadiness
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Progression reflects demonstrated breadth, refinement, and
              grounded calibration—never volume alone.
            </p>
          </div>
          <span className="text-xs font-medium text-accent whitespace-nowrap">
            Current: {degreeProgress.current.title}
          </span>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {MASTERY_DEGREES.map((deg) => {
            const isAttained = deg.rank <= degreeProgress.current.rank;
            const isCurrent = deg.rank === degreeProgress.current.rank;

            return (
              <li
                key={deg.id}
                className={`p-5 rounded-xl border flex flex-col justify-between ${
                  isCurrent
                    ? 'border-accent bg-accent-soft'
                    : isAttained
                      ? 'border-line bg-surface'
                      : 'border-line-subtle bg-surface-recessed'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-2.5">
                    <span className="font-mono tabular-nums text-ink-muted">
                      0{deg.rank}
                    </span>
                    {isAttained && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-accent">
                        <Check className="w-3 h-3" aria-hidden="true" />
                        {isCurrent ? 'Current' : 'Attained'}
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif text-base font-medium text-ink">
                    {deg.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-ink-secondary leading-relaxed">
                    {deg.description}
                  </p>
                </div>

                <p className="mt-4 pt-3 border-t border-line-subtle font-mono tabular-nums text-[11px] text-ink-muted">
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
