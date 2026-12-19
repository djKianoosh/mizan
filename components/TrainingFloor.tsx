'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Compass,
  Loader2,
  RotateCcw,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  AMBIGUITY_TIERS,
  MENTOR_WELCOME,
  SCALE_META,
} from '@/lib/curriculum';
import {
  AmbiguityTier,
  DegreeProgress,
  DialogueEntry,
  RangeCell,
  Scenario,
  TriadScores,
} from '@/lib/types';
import EditorialPlate from './EditorialPlate';
import RangeMatrix from './RangeMatrix';
import TriadDiagram from './TriadDiagram';

interface TrainingFloorProps {
  scenario: Scenario;
  dialogue: DialogueEntry[];
  draft: string;
  onDraftChange: (value: string) => void;
  validationError: string | null;
  apiError: string | null;
  onRetryLastAction: (() => void) | null;
  isEvaluating: boolean;
  isGeneratingScenario: boolean;
  canAdvance: boolean;
  studiesCompleted: number;
  refinedCount: number;
  currentTier: AmbiguityTier;
  triadScores: TriadScores;
  degreeProgress: DegreeProgress;
  rangeCells: RangeCell[];
  welcomeDismissed: boolean;
  onDismissWelcome: () => void;
  composerRef: React.RefObject<HTMLTextAreaElement | null>;
  onSubmitObservation: () => void;
  onRequestDirection: () => void;
  onRefineStudy: () => void;
  onNextScenario: () => void;
  onOpenRange: () => void;
}

export default function TrainingFloor({
  scenario,
  dialogue,
  draft,
  onDraftChange,
  validationError,
  apiError,
  onRetryLastAction,
  isEvaluating,
  isGeneratingScenario,
  canAdvance,
  studiesCompleted,
  refinedCount,
  currentTier,
  triadScores,
  degreeProgress,
  rangeCells,
  welcomeDismissed,
  onDismissWelcome,
  composerRef,
  onSubmitObservation,
  onRequestDirection,
  onRefineStudy,
  onNextScenario,
  onOpenRange,
}: TrainingFloorProps) {
  const [expandedNotesId, setExpandedNotesId] = useState<string | null>(null);

  const tierInfo = AMBIGUITY_TIERS[scenario.ambiguityTier];
  const scaleInfo = SCALE_META[scenario.scale];
  const activeTierInfo = AMBIGUITY_TIERS[currentTier];

  const userTurnsInStudy = dialogue.filter(
    (d) => d.role === 'user' && d.kind === 'observation'
  ).length;
  const wordCount = draft.trim() ? draft.trim().split(/\s+/).length : 0;

  const latestEvaluatedMentor = [...dialogue]
    .reverse()
    .find((d) => d.role === 'mentor' && d.kind === 'reflection' && d.scores);

  const displayedTriad: TriadScores =
    studiesCompleted > 0
      ? triadScores
      : latestEvaluatedMentor?.scores ?? triadScores;

  const showWelcome = studiesCompleted === 0 && !welcomeDismissed;

  const handleComposerKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isEvaluating && !isGeneratingScenario) {
        onSubmitObservation();
      }
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-6 lg:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Primary Reading & Practice Column */}
        <div className="lg:col-span-8 space-y-5">
          {showWelcome && (
            <aside
              aria-label="First-session orientation"
              className="bg-surface-recessed border border-line rounded-xl px-5 py-4 flex items-start justify-between gap-4"
            >
              <p className="text-sm leading-relaxed text-ink-secondary max-w-[68ch]">
                {MENTOR_WELCOME}
              </p>
              <button
                type="button"
                onClick={onDismissWelcome}
                aria-label="Dismiss welcome note"
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-ink-muted hover:text-ink rounded-full hover:bg-surface-subtle transition-colors shrink-0"
              >
                <span className="hidden sm:inline">Dismiss</span>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </aside>
          )}

          {/* Active Scenario Surface */}
          <motion.article
            key={scenario.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            aria-label={`Study ${scenario.studyNumber}: ${scenario.title}`}
            className="bg-surface border border-line rounded-xl p-6 sm:p-8"
          >
            {isGeneratingScenario ? (
              <div className="py-12 flex flex-col items-center justify-center text-center gap-3">
                <Loader2
                  className="w-5 h-5 text-accent animate-spin"
                  aria-hidden="true"
                />
                <p className="font-serif text-lg text-ink">
                  Composing the next study
                </p>
                <p className="text-sm text-ink-muted">
                  Calibrating ambiguity load and shifting to a fresh setting.
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-ink-muted">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="font-mono tabular-nums text-ink font-medium">
                      Study {String(scenario.studyNumber).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{scaleInfo.label}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Tier {tierInfo.numeral}: {tierInfo.name}
                    </span>
                  </div>
                  {userTurnsInStudy >= 2 && (
                    <span className="text-ochre font-medium">Refined Study</span>
                  )}
                </div>

                <h1 className="mt-4 font-serif text-3xl sm:text-[34px] font-medium text-ink leading-[1.15] tracking-tight text-balance">
                  {scenario.title}
                </h1>
                <p className="mt-1.5 text-sm italic font-serif text-ink-muted">
                  {scenario.setting}
                </p>

                <div className="mt-6 pt-6 border-t border-line-subtle">
                  <p className="text-[15.5px] sm:text-base leading-[1.8] text-ink-secondary max-w-[65ch]">
                    {scenario.narrative}
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-line-subtle">
                  <p className="text-sm sm:text-[15px] font-medium text-ink leading-relaxed max-w-[65ch]">
                    {scenario.invitation}
                  </p>
                </div>
              </>
            )}
          </motion.article>

          {/* Reflection & Inquiry Thread */}
          {dialogue.length > 0 && (
            <section
              aria-label="Study exchange"
              className="bg-surface border border-line rounded-xl overflow-hidden divide-y divide-line-subtle"
            >
              {dialogue.map((entry, idx) => {
                if (entry.role === 'user') {
                  const isRefinement =
                    entry.kind === 'observation' &&
                    dialogue
                      .slice(0, idx)
                      .some((d) => d.role === 'user' && d.kind === 'observation');

                  return (
                    <div key={entry.id} className="p-6 sm:px-8">
                      <div className="flex items-center justify-between gap-4 text-xs text-ink-muted mb-2.5">
                        <span className="font-medium text-ink">
                          {entry.kind === 'hint_request'
                            ? 'Direction Requested'
                            : isRefinement
                              ? 'Refined Observation'
                              : 'Your Observation'}
                        </span>
                        <span className="font-mono tabular-nums">
                          {new Date(entry.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-[15px] leading-[1.72] text-ink-secondary max-w-[65ch]">
                        {entry.text}
                      </p>
                    </div>
                  );
                }

                const isExpanded = expandedNotesId === entry.id;
                const hasScores =
                  entry.kind === 'reflection' && Boolean(entry.scores);

                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="p-6 sm:px-8 bg-surface-recessed"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted mb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-accent">
                          {entry.kind === 'direction'
                            ? 'Mentor — Direction of Inquiry'
                            : 'Mentor — Reflection'}
                        </span>
                        {entry.traditionLens && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{entry.traditionLens}</span>
                          </>
                        )}
                      </div>
                      {hasScores && entry.scores && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedNotesId(isExpanded ? null : entry.id)
                          }
                          aria-expanded={isExpanded}
                          className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink transition-colors rounded-sm"
                        >
                          <span>Calibration notes</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                      )}
                    </div>

                    <p className="text-[15px] leading-[1.75] text-ink max-w-[65ch]">
                      {entry.text}
                    </p>

                    {entry.inquiry && (
                      <div className="mt-4 pt-4 border-t border-line-subtle">
                        <p className="font-serif text-[17px] italic leading-relaxed text-ink max-w-[65ch]">
                          {entry.inquiry}
                        </p>
                      </div>
                    )}

                    {isExpanded && entry.scores && entry.criterionNotes && (
                      <dl className="mt-5 pt-4 border-t border-line-subtle grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                        <div>
                          <dt className="flex items-center justify-between text-ink-muted">
                            <span>Groundedness</span>
                            <span className="font-mono tabular-nums font-medium text-ink">
                              {entry.scores.groundedness.toFixed(1)} / 5
                            </span>
                          </dt>
                          <dd className="mt-1 text-ink-secondary leading-relaxed">
                            {entry.criterionNotes.groundedness}
                          </dd>
                        </div>
                        <div>
                          <dt className="flex items-center justify-between text-ink-muted">
                            <span>Depth</span>
                            <span className="font-mono tabular-nums font-medium text-ink">
                              {entry.scores.depth.toFixed(1)} / 5
                            </span>
                          </dt>
                          <dd className="mt-1 text-ink-secondary leading-relaxed">
                            {entry.criterionNotes.depth}
                          </dd>
                        </div>
                        <div>
                          <dt className="flex items-center justify-between text-ink-muted">
                            <span>Alignment</span>
                            <span className="font-mono tabular-nums font-medium text-ink">
                              {entry.scores.alignment.toFixed(1)} / 5
                            </span>
                          </dt>
                          <dd className="mt-1 text-ink-secondary leading-relaxed">
                            {entry.criterionNotes.alignment}
                          </dd>
                        </div>
                      </dl>
                    )}
                  </motion.div>
                );
              })}

              {canAdvance && !isEvaluating && !isGeneratingScenario && (
                <div className="p-6 sm:px-8 bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-sm text-ink-secondary">
                    {userTurnsInStudy >= 2
                      ? 'You have refined this study. Record it and move to the next scene whenever you are ready.'
                      : 'Stay with this scene to test a deeper angle, or record your study and move on.'}
                  </p>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={onRefineStudy}
                      className="px-4 py-2 text-sm font-medium text-ink bg-surface border border-line-strong hover:border-ink rounded-full transition-colors whitespace-nowrap shrink-0"
                    >
                      Refine This Study
                    </button>
                    <button
                      type="button"
                      onClick={onNextScenario}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-accent-fg bg-accent-solid hover:bg-accent-solid-hover rounded-full transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Next Scenario</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Error Notice */}
          {apiError && (
            <div
              role="alert"
              className="bg-danger-soft border border-danger-border rounded-xl p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="text-sm text-danger">
                <span className="font-medium">Service notice: </span>
                {apiError}
              </div>
              {onRetryLastAction && (
                <button
                  type="button"
                  onClick={onRetryLastAction}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-danger border border-danger-border hover:bg-surface/60 rounded-full transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Try Again</span>
                </button>
              )}
            </div>
          )}

          {/* Observation Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmitObservation();
            }}
            className="bg-surface border border-line rounded-xl p-6 sm:p-8"
          >
            <div className="flex items-baseline justify-between gap-4 mb-2.5">
              <label
                htmlFor="observation-input"
                className="text-sm font-medium text-ink"
              >
                {userTurnsInStudy > 0
                  ? 'Refine or extend your observation'
                  : 'Your observation'}
              </label>
              <div className="flex items-center gap-3 text-xs text-ink-muted">
                <span className="hidden sm:inline font-mono text-[11px] text-ink-subtle">
                  ⌘↵ / Ctrl+Enter
                </span>
                <span className="font-mono tabular-nums">
                  {wordCount} {wordCount === 1 ? 'word' : 'words'}
                </span>
              </div>
            </div>

            <textarea
              ref={composerRef}
              id="observation-input"
              rows={4}
              value={draft}
              onChange={(e) => onDraftChange(e.target.value)}
              onKeyDown={handleComposerKeyDown}
              disabled={isEvaluating || isGeneratingScenario}
              placeholder={
                userTurnsInStudy > 0
                  ? 'Test the mentor’s question, or trace a second subtler opening inside the scene...'
                  : 'Name one genuine positive aspect or constructive opening you notice here, and briefly explain why it holds up...'
              }
              aria-invalid={Boolean(validationError)}
              aria-describedby={validationError ? 'observation-error' : undefined}
              className="w-full rounded-lg border border-line bg-surface-recessed px-4 py-3 text-[15px] leading-relaxed text-ink placeholder:text-ink-subtle focus:bg-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-60 transition-colors resize-y"
            />

            {validationError && (
              <p
                id="observation-error"
                role="alert"
                className="mt-2 text-xs font-medium text-danger"
              >
                {validationError}
              </p>
            )}

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={onRequestDirection}
                disabled={isEvaluating || isGeneratingScenario}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-ink-secondary bg-transparent border border-line hover:border-line-strong hover:text-ink disabled:opacity-50 rounded-full transition-colors whitespace-nowrap shrink-0"
              >
                <Compass className="w-4 h-4 text-ink-muted" aria-hidden="true" />
                <span>Request a Direction</span>
              </button>

              <button
                type="submit"
                disabled={isEvaluating || isGeneratingScenario}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-accent-fg bg-accent-solid hover:bg-accent-solid-hover disabled:opacity-60 rounded-full transition-colors whitespace-nowrap shrink-0"
              >
                {isEvaluating ? (
                  <>
                    <Loader2
                      className="w-4 h-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Considering...</span>
                  </>
                ) : (
                  <span>
                    {userTurnsInStudy > 0
                      ? 'Submit Refinement'
                      : 'Submit Observation'}
                  </span>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Companion Rail */}
        <aside
          aria-label="Practice standing and balance"
          className="lg:col-span-4 space-y-5 lg:sticky lg:top-20"
        >
          <div className="bg-surface border border-line rounded-xl divide-y divide-line-subtle">
            <div className="p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-serif text-lg font-medium text-ink">
                  {degreeProgress.current.title}
                </h2>
                <span className="font-mono tabular-nums text-xs text-ink-muted">
                  Degree {degreeProgress.current.rank} of 5
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-muted leading-relaxed">
                {degreeProgress.current.description}
              </p>

              <div className="mt-3.5">
                <div className="h-1 w-full bg-surface-subtle rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent transition-all duration-300"
                    style={{
                      width: `${Math.max(4, Math.round(degreeProgress.progressRatio * 100))}%`,
                    }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-ink-muted leading-relaxed">
                  {degreeProgress.requirementsSummary}
                </p>
              </div>

              <dl className="mt-4 pt-3.5 border-t border-line-subtle grid grid-cols-3 gap-2">
                <div>
                  <dt className="text-[11px] text-ink-muted">Studies</dt>
                  <dd className="font-mono tabular-nums text-base font-medium text-ink mt-0.5">
                    {studiesCompleted}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-ink-muted">Refined</dt>
                  <dd className="font-mono tabular-nums text-base font-medium text-ochre mt-0.5">
                    {refinedCount}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-ink-muted">Load</dt>
                  <dd className="font-mono tabular-nums text-base font-medium text-ink mt-0.5">
                    Tier {activeTierInfo.numeral}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="p-5">
              <div className="flex items-baseline justify-between mb-2">
                <h2 className="text-xs font-semibold text-ink-secondary tracking-wide">
                  Perception Triad
                </h2>
                <span className="text-[11px] text-ink-muted">
                  {studiesCompleted > 0
                    ? 'Rolling balance'
                    : latestEvaluatedMentor
                      ? 'Current study'
                      : 'Awaiting study'}
                </span>
              </div>
              <TriadDiagram scores={displayedTriad} compact />
            </div>

            <div className="p-5">
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="text-xs font-semibold text-ink-secondary tracking-wide">
                  Range Matrix
                </h2>
                <button
                  type="button"
                  onClick={onOpenRange}
                  className="text-xs text-accent hover:text-accent-hover underline underline-offset-4 decoration-accent-border transition-colors"
                >
                  Inspect full map
                </button>
              </div>
              <RangeMatrix
                cells={rangeCells}
                activeScale={scenario.scale}
                activeTier={scenario.ambiguityTier}
                compact
              />
            </div>
          </div>

          <div className="hidden lg:block">
            <EditorialPlate
              plate="still-tea"
              caption="Plate I — Stillness beside weight."
              priority
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
