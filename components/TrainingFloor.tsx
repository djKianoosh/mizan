'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Compass,
  Loader2,
  RotateCcw,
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

  const focusComposer = () => {
    composerRef.current?.focus();
    composerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-6 lg:py-7">
      {/* Concise Editorial Hero Strip */}
      <section
        aria-label="Studio introduction"
        className="pb-6 mb-6 border-b border-[#DCE0DC] flex flex-col lg:flex-row lg:items-end justify-between gap-5"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#525A57] tracking-wide mb-1.5">
            Studio for Grounded Perception
          </p>
          <h1 className="font-serif text-3xl sm:text-[34px] font-medium tracking-tight text-[#171A19] leading-[1.15] text-balance">
            Train the eye for what holds steady inside ambiguity.
          </h1>
          <p className="mt-2.5 text-sm sm:text-[15px] text-[#4A524F] leading-relaxed max-w-2xl">
            {studiesCompleted === 0
              ? MENTOR_WELCOME
              : 'Examine each scene without hurry. Name what is real, modest, and workable—then test whether it holds under pressure.'}
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={canAdvance ? onNextScenario : focusComposer}
            disabled={isGeneratingScenario}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#1B4D3E] bg-white border border-[#1B4D3E]/35 hover:border-[#1B4D3E] hover:bg-[#1B4D3E]/[0.04] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]"
          >
            <span>
              {canAdvance
                ? 'Advance to Next Study'
                : userTurnsInStudy > 0
                  ? 'Continue Reflection'
                  : `Begin Study ${String(scenario.studyNumber).padStart(2, '0')}`}
            </span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Main Two-Zone Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left / Primary Reading & Practice Column */}
        <div className="lg:col-span-8 space-y-5">
          {/* Active Scenario Surface */}
          <motion.article
            key={scenario.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            aria-label={`Study ${scenario.studyNumber}: ${scenario.title}`}
            className="bg-white border border-[#DCE0DC] rounded-md p-6 sm:p-7"
          >
            {isGeneratingScenario ? (
              <div className="py-12 flex flex-col items-center justify-center text-center gap-3">
                <Loader2
                  className="w-5 h-5 text-[#1B4D3E] animate-spin"
                  aria-hidden="true"
                />
                <p className="font-serif text-lg text-[#171A19]">
                  Composing the next study
                </p>
                <p className="text-sm text-[#525A57]">
                  Calibrating ambiguity load and shifting to a fresh setting.
                </p>
              </div>
            ) : (
              <>
                {/* Clean unboxed metadata row */}
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#525A57]">
                  <span className="font-mono tabular-nums text-[#171A19] font-medium">
                    Study {String(scenario.studyNumber).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{scaleInfo.label}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Tier {tierInfo.numeral}: {tierInfo.name}
                  </span>
                  {userTurnsInStudy >= 2 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#8C6229] font-medium">
                        Refined Study
                      </span>
                    </>
                  )}
                </div>

                <h2 className="mt-3 font-serif text-2xl sm:text-[28px] font-medium text-[#171A19] leading-snug text-balance">
                  {scenario.title}
                </h2>
                <p className="mt-1 text-xs sm:text-sm italic font-serif text-[#525A57]">
                  {scenario.setting}
                </p>

                <div className="mt-5 pt-5 border-t border-[#EBEEEC]">
                  <p className="text-[15.5px] sm:text-base leading-[1.78] text-[#222725] max-w-prose">
                    {scenario.narrative}
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-[#EBEEEC]">
                  <p className="text-sm sm:text-[15px] font-medium text-[#171A19] leading-relaxed">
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
              className="bg-white border border-[#DCE0DC] rounded-md divide-y divide-[#EBEEEC]"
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
                      <div className="flex items-center justify-between gap-4 text-xs text-[#525A57] mb-2">
                        <span className="font-medium text-[#171A19]">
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
                      <p className="text-[15px] leading-relaxed text-[#222725] max-w-prose">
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
                    className="p-6 sm:px-8 bg-[#FAFBF9]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#525A57] mb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-[#1B4D3E]">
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
                          className="inline-flex items-center gap-1 text-xs text-[#525A57] hover:text-[#171A19] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] rounded-sm"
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

                    <p className="text-[15px] leading-[1.72] text-[#1D2220] max-w-prose">
                      {entry.text}
                    </p>

                    {entry.inquiry && (
                      <div className="mt-4 pt-4 border-t border-[#E6EAE6]">
                        <p className="font-serif text-[17px] italic leading-relaxed text-[#171A19] max-w-prose">
                          {entry.inquiry}
                        </p>
                      </div>
                    )}

                    {/* Expandable Calibration Notes (quiet, candid rubric transparency) */}
                    {isExpanded && entry.scores && entry.criterionNotes && (
                      <dl className="mt-5 pt-4 border-t border-[#E6EAE6] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                        <div>
                          <dt className="flex items-center justify-between text-[#525A57]">
                            <span>Groundedness</span>
                            <span className="font-mono tabular-nums font-medium text-[#171A19]">
                              {entry.scores.groundedness.toFixed(1)} / 5
                            </span>
                          </dt>
                          <dd className="mt-1 text-[#373E3B] leading-relaxed">
                            {entry.criterionNotes.groundedness}
                          </dd>
                        </div>
                        <div>
                          <dt className="flex items-center justify-between text-[#525A57]">
                            <span>Depth</span>
                            <span className="font-mono tabular-nums font-medium text-[#171A19]">
                              {entry.scores.depth.toFixed(1)} / 5
                            </span>
                          </dt>
                          <dd className="mt-1 text-[#373E3B] leading-relaxed">
                            {entry.criterionNotes.depth}
                          </dd>
                        </div>
                        <div>
                          <dt className="flex items-center justify-between text-[#525A57]">
                            <span>Alignment</span>
                            <span className="font-mono tabular-nums font-medium text-[#171A19]">
                              {entry.scores.alignment.toFixed(1)} / 5
                            </span>
                          </dt>
                          <dd className="mt-1 text-[#373E3B] leading-relaxed">
                            {entry.criterionNotes.alignment}
                          </dd>
                        </div>
                      </dl>
                    )}
                  </motion.div>
                );
              })}

              {/* Choice Bar once the user has identified a genuine positive angle */}
              {canAdvance && !isEvaluating && !isGeneratingScenario && (
                <div className="p-6 sm:px-8 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-sm text-[#4A524F]">
                    {userTurnsInStudy >= 2
                      ? 'You have refined this study. Record it and move to the next scene whenever you are ready.'
                      : 'Stay with this scene to test a deeper angle, or record your study and move on.'}
                  </p>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={onRefineStudy}
                      className="px-4 py-2 text-sm font-medium text-[#171A19] bg-white border border-[#C9D0CC] hover:border-[#171A19] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]"
                    >
                      Refine This Study
                    </button>
                    <button
                      type="button"
                      onClick={onNextScenario}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] focus-visible:ring-offset-2"
                    >
                      <span>Next Scenario</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Error Notice (propagates real API failures cleanly) */}
          {apiError && (
            <div
              role="alert"
              className="bg-white border border-[#B95B49]/50 rounded-md p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="text-sm text-[#6E2C20]">
                <span className="font-medium">Service notice: </span>
                {apiError}
              </div>
              {onRetryLastAction && (
                <button
                  type="button"
                  onClick={onRetryLastAction}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#6E2C20] border border-[#B95B49]/50 hover:bg-[#B95B49]/5 rounded-md transition-colors whitespace-nowrap shrink-0"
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
            className="bg-white border border-[#DCE0DC] rounded-md p-6 sm:p-8"
          >
            <div className="flex items-baseline justify-between gap-4 mb-2.5">
              <label
                htmlFor="observation-input"
                className="text-sm font-medium text-[#171A19]"
              >
                {userTurnsInStudy > 0
                  ? 'Refine or extend your observation'
                  : 'Your observation'}
              </label>
              <span className="font-mono tabular-nums text-xs text-[#525A57]">
                {wordCount} {wordCount === 1 ? 'word' : 'words'}
              </span>
            </div>

            <textarea
              ref={composerRef}
              id="observation-input"
              rows={4}
              value={draft}
              onChange={(e) => onDraftChange(e.target.value)}
              disabled={isEvaluating || isGeneratingScenario}
              placeholder={
                userTurnsInStudy > 0
                  ? 'Test the mentor’s question, or trace a second subtler opening inside the scene...'
                  : 'Name one genuine positive aspect or constructive opening you notice here, and briefly explain why it holds up...'
              }
              aria-invalid={Boolean(validationError)}
              aria-describedby={validationError ? 'observation-error' : undefined}
              className="w-full rounded-md border border-[#CFD5D1] bg-[#FAFBF9] px-4 py-3 text-[15px] leading-relaxed text-[#171A19] placeholder:text-[#76807C] focus:bg-white focus:border-[#1B4D3E] focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/20 disabled:opacity-60 transition-colors resize-y"
            />

            {validationError && (
              <p
                id="observation-error"
                role="alert"
                className="mt-2 text-xs font-medium text-[#8C3626]"
              >
                {validationError}
              </p>
            )}

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={onRequestDirection}
                disabled={isEvaluating || isGeneratingScenario}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-[#373E3B] bg-transparent border border-[#D4DAD6] hover:border-[#8A9490] hover:text-[#171A19] disabled:opacity-50 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]"
              >
                <Compass className="w-4 h-4 text-[#525A57]" aria-hidden="true" />
                <span>Request a Direction</span>
              </button>

              <button
                type="submit"
                disabled={isEvaluating || isGeneratingScenario}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] disabled:opacity-60 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E] focus-visible:ring-offset-2"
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

        {/* Right Companion Rail */}
        <aside
          aria-label="Practice standing and balance"
          className="lg:col-span-4 space-y-5 lg:sticky lg:top-20"
        >
          <div className="bg-white border border-[#DCE0DC] rounded-md divide-y divide-[#EBEEEC]">
            {/* Standing & Adaptive Load */}
            <div className="p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-serif text-lg font-medium text-[#171A19]">
                  {degreeProgress.current.title}
                </h3>
                <span className="font-mono tabular-nums text-xs text-[#525A57]">
                  Degree {degreeProgress.current.rank} of 5
                </span>
              </div>
              <p className="mt-1 text-xs text-[#525A57]">
                {degreeProgress.current.description}
              </p>

              {/* Quiet hairline progress track toward next degree */}
              <div className="mt-3.5">
                <div className="h-1 w-full bg-[#EBEEEC] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1B4D3E] transition-all duration-300"
                    style={{
                      width: `${Math.max(4, Math.round(degreeProgress.progressRatio * 100))}%`,
                    }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-[#525A57] leading-relaxed">
                  {degreeProgress.requirementsSummary}
                </p>
              </div>

              <dl className="mt-4 pt-3.5 border-t border-[#EBEEEC] grid grid-cols-3 gap-2">
                <div>
                  <dt className="text-[11px] text-[#525A57]">Studies</dt>
                  <dd className="font-mono tabular-nums text-base font-medium text-[#171A19] mt-0.5">
                    {studiesCompleted}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#525A57]">Refined</dt>
                  <dd className="font-mono tabular-nums text-base font-medium text-[#8C6229] mt-0.5">
                    {refinedCount}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#525A57]">Load</dt>
                  <dd className="font-mono tabular-nums text-base font-medium text-[#171A19] mt-0.5">
                    Tier {activeTierInfo.numeral}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Live Perception Triad */}
            <div className="p-5">
              <div className="flex items-baseline justify-between mb-2">
                <h3 className="text-xs font-semibold text-[#373E3B] tracking-wide">
                  Perception Triad
                </h3>
                <span className="text-[11px] text-[#525A57]">
                  {studiesCompleted > 0
                    ? 'Rolling balance'
                    : latestEvaluatedMentor
                      ? 'Current study'
                      : 'Awaiting study'}
                </span>
              </div>
              <TriadDiagram scores={displayedTriad} compact />
            </div>

            {/* Compact Range Matrix */}
            <div className="p-5">
              <div className="flex items-baseline justify-between mb-3">
                <h3 className="text-xs font-semibold text-[#373E3B] tracking-wide">
                  Range Matrix
                </h3>
                <button
                  type="button"
                  onClick={onOpenRange}
                  className="text-xs text-[#1B4D3E] hover:text-[#113328] underline underline-offset-4 decoration-[#1B4D3E]/40 transition-colors"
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

          <EditorialPlate
            plate="still-tea"
            caption="Plate I — Stillness beside weight."
            priority
          />
        </aside>
      </div>
    </div>
  );
}
