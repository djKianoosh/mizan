'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Download, RotateCcw } from 'lucide-react';
import { ALL_SCALES, AMBIGUITY_TIERS, SCALE_META } from '@/lib/curriculum';
import { formatLedgerMarkdown } from '@/lib/progression';
import { ScaleType, StudyRecord } from '@/lib/types';

interface StudyLedgerViewProps {
  studies: StudyRecord[];
  initialExpandedId: string | null;
  onReturnToFloor: () => void;
  onResetPractice: () => void;
}

export default function StudyLedgerView({
  studies,
  initialExpandedId,
  onReturnToFloor,
  onResetPractice,
}: StudyLedgerViewProps) {
  const [scaleFilter, setScaleFilter] = useState<'all' | ScaleType>('all');
  const [expandedId, setExpandedId] = useState<string | null>(initialExpandedId);
  const [confirmReset, setConfirmReset] = useState(false);

  const filtered =
    scaleFilter === 'all'
      ? [...studies].reverse()
      : [...studies].reverse().filter((s) => s.scenario.scale === scaleFilter);

  const handleExport = () => {
    const markdown = formatLedgerMarkdown(studies);
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mizan-study-ledger.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8 lg:py-10 space-y-8">
      <header className="pb-6 border-b border-[#DCE0DC] flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#525A57] tracking-wide mb-2">
            Archival Record
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#171A19] leading-tight text-balance">
            Study Ledger
          </h1>
          <p className="mt-2.5 text-sm sm:text-[15px] text-[#4A524F] leading-relaxed">
            Every completed study is preserved here with your initial angle,
            refinements, and mentor notes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {studies.length > 0 && (
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-[#171A19] bg-white border border-[#CFD5D1] hover:border-[#171A19] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Export Ledger</span>
            </button>
          )}

          {studies.length > 0 && !confirmReset && (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#525A57] hover:text-[#8C3626] transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Practice</span>
            </button>
          )}

          {confirmReset && (
            <div className="flex items-center gap-2 bg-white border border-[#B95B49]/50 rounded-md px-3 py-1.5 text-xs">
              <span className="text-[#6E2C20]">Clear all recorded studies?</span>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetPractice();
                }}
                className="font-medium text-[#8C3626] underline underline-offset-2"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-[#525A57] hover:text-[#171A19]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Interactive Scale Filter Control */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filter studies by scale"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#ECEFEB] rounded-md"
        >
          <button
            type="button"
            onClick={() => setScaleFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
              scaleFilter === 'all'
                ? 'bg-white text-[#171A19] shadow-xs'
                : 'text-[#525A57] hover:text-[#171A19]'
            }`}
          >
            All ({studies.length})
          </button>
          {ALL_SCALES.map((scale) => {
            const count = studies.filter((s) => s.scenario.scale === scale).length;
            return (
              <button
                key={scale}
                type="button"
                onClick={() => setScaleFilter(scale)}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                  scaleFilter === scale
                    ? 'bg-white text-[#171A19] shadow-xs'
                    : 'text-[#525A57] hover:text-[#171A19]'
                }`}
              >
                {SCALE_META[scale].shortLabel} ({count})
              </button>
            );
          })}
        </div>

        <p className="font-mono tabular-nums text-xs text-[#525A57]">
          Showing {filtered.length} of {studies.length}
        </p>
      </div>

      {/* Empty State or Study List */}
      {studies.length === 0 ? (
        <div className="bg-white border border-[#DCE0DC] rounded-md p-10 sm:p-14 text-center max-w-2xl">
          <h2 className="font-serif text-2xl font-medium text-[#171A19]">
            Your ledger is still open at page one.
          </h2>
          <p className="mt-2.5 text-sm text-[#525A57] leading-relaxed max-w-md mx-auto">
            Complete your first study on the Training Floor and advance to the
            next scenario to record your observations and calibration notes here.
          </p>
          <button
            type="button"
            onClick={onReturnToFloor}
            className="mt-6 px-5 py-2.5 text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-md transition-colors"
          >
            Return to Training Floor
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#DCE0DC] rounded-md p-10 text-center">
          <p className="text-sm text-[#525A57]">
            No studies recorded yet in the{' '}
            {scaleFilter !== 'all' ? SCALE_META[scaleFilter].label : ''} scale.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-[#DCE0DC] rounded-md divide-y divide-[#EBEEEC]">
          {filtered.map((study) => {
            const isOpen = expandedId === study.id;
            const tier = AMBIGUITY_TIERS[study.scenario.ambiguityTier];

            return (
              <article key={study.id} className="p-6 sm:px-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#525A57]">
                      <span className="font-mono tabular-nums text-[#171A19] font-medium">
                        Study {String(study.scenario.studyNumber).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{SCALE_META[study.scenario.scale].label}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Tier {tier.numeral}: {tier.name}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{study.traditionLens}</span>
                      {study.refined && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#8C6229] font-medium">
                            Refined
                          </span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-1.5 font-serif text-xl font-medium text-[#171A19]">
                      {study.scenario.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-6 shrink-0">
                    <dl className="flex items-center gap-4 text-xs font-mono tabular-nums">
                      <div>
                        <dt className="text-[10px] text-[#525A57] font-sans">
                          Grd
                        </dt>
                        <dd className="text-[#171A19] font-medium">
                          {study.finalScores.groundedness.toFixed(1)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] text-[#525A57] font-sans">
                          Dep
                        </dt>
                        <dd className="text-[#171A19] font-medium">
                          {study.finalScores.depth.toFixed(1)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] text-[#525A57] font-sans">
                          Aln
                        </dt>
                        <dd className="text-[#171A19] font-medium">
                          {study.finalScores.alignment.toFixed(1)}
                        </dd>
                      </div>
                    </dl>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : study.id)}
                      aria-expanded={isOpen}
                      aria-label={`${isOpen ? 'Collapse' : 'Inspect'} Study ${study.scenario.studyNumber}: ${study.scenario.title}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4D3E] hover:text-[#113328] whitespace-nowrap shrink-0"
                    >
                      <span>{isOpen ? 'Close' : 'Inspect'}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="mt-5 pt-5 border-t border-[#EBEEEC] space-y-5 max-w-3xl">
                    <div>
                      <p className="text-xs font-medium text-[#525A57] mb-1.5">
                        Scenario — {study.scenario.setting}
                      </p>
                      <p className="text-sm leading-relaxed text-[#2A302E]">
                        {study.scenario.narrative}
                      </p>
                    </div>

                    <div className="space-y-4 pt-2">
                      {study.dialogue.map((entry) => (
                        <div
                          key={entry.id}
                          className="pt-3 border-t border-[#F0F2F0]"
                        >
                          <p className="text-xs font-medium text-[#525A57] mb-1">
                            {entry.role === 'user'
                              ? entry.kind === 'hint_request'
                                ? 'Direction Requested'
                                : 'Your Observation'
                              : 'Mentor Reflection'}
                          </p>
                          <p className="text-sm leading-relaxed text-[#171A19]">
                            {entry.text}
                          </p>
                          {entry.inquiry && (
                            <p className="mt-2 font-serif text-[15px] italic text-[#373E3B]">
                              {entry.inquiry}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
