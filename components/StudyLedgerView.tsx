'use client';

import React, { useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { ALL_SCALES, AMBIGUITY_TIERS, SCALE_META } from '@/lib/curriculum';
import { formatLedgerMarkdown } from '@/lib/progression';
import {
  PersistedStudioState,
  parseStudioBackup,
  serializeStudioBackup,
} from '@/lib/storage';
import { ScaleType, StudyRecord } from '@/lib/types';

interface StudyLedgerViewProps {
  studies: StudyRecord[];
  currentStateForBackup: PersistedStudioState;
  expandedId: string | null;
  onExpandedIdChange: (id: string | null) => void;
  onReturnToFloor: () => void;
  onResetPractice: () => void;
  onImportBackup: (state: PersistedStudioState) => void;
}

export default function StudyLedgerView({
  studies,
  currentStateForBackup,
  expandedId,
  onExpandedIdChange,
  onReturnToFloor,
  onResetPractice,
  onImportBackup,
}: StudyLedgerViewProps) {
  const [scaleFilter, setScaleFilter] = useState<'all' | ScaleType>('all');
  const [confirmReset, setConfirmReset] = useState(false);
  const [backupNotice, setBackupNotice] = useState<{
    kind: 'ok' | 'error';
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filtered =
    scaleFilter === 'all'
      ? [...studies].reverse()
      : [...studies].reverse().filter((s) => s.scenario.scale === scaleFilter);

  const triggerDownload = (filename: string, contents: string, mime: string) => {
    const blob = new Blob([contents], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportMarkdown = () => {
    const markdown = formatLedgerMarkdown(studies);
    triggerDownload(
      'mizan-study-ledger.md',
      markdown,
      'text/markdown;charset=utf-8'
    );
  };

  const handleExportJson = () => {
    const json = serializeStudioBackup(currentStateForBackup);
    triggerDownload(
      'mizan-backup.json',
      json,
      'application/json;charset=utf-8'
    );
    setBackupNotice({
      kind: 'ok',
      message: 'Local backup exported as mizan-backup.json.',
    });
  };

  const handleImportFile = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const result = parseStudioBackup(text);
      if (!result.ok) {
        setBackupNotice({ kind: 'error', message: result.error });
        return;
      }
      onImportBackup(result.state);
      setBackupNotice({
        kind: 'ok',
        message: `Restored ${result.state.completedStudies.length} completed ${result.state.completedStudies.length === 1 ? 'study' : 'studies'} from backup.`,
      });
    } catch {
      setBackupNotice({
        kind: 'error',
        message: 'Unable to read the selected backup file.',
      });
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8 lg:py-10 space-y-8">
      <header className="pb-6 border-b border-line flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-ink leading-tight text-balance">
            Study Ledger
          </h1>
          <p className="mt-2.5 text-sm sm:text-[15px] text-ink-secondary leading-relaxed max-w-[65ch]">
            Every completed study is stored locally on this device with your
            initial angle, refinements, and mentor notes. Export a JSON backup
            to carry your archive to another browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleImportFile(e)}
            className="hidden"
            aria-label="Import Mizan JSON backup"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-ink bg-surface border border-line hover:border-line-strong rounded-full transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
            <span>Import Backup</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-ink bg-surface border border-line hover:border-line-strong rounded-full transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
            <span>Export JSON</span>
          </button>

          {studies.length > 0 && (
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-ink bg-surface border border-line hover:border-line-strong rounded-full transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
              <span>Export Markdown</span>
            </button>
          )}

          {studies.length > 0 && !confirmReset && (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-ink-muted hover:text-danger transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Practice</span>
            </button>
          )}

          {confirmReset && (
            <div className="flex items-center gap-2 bg-danger-soft border border-danger-border rounded-full px-3.5 py-1.5 text-xs">
              <span className="text-danger">Clear all recorded studies?</span>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetPractice();
                }}
                className="font-medium text-danger underline underline-offset-2"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-ink-muted hover:text-ink"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </header>

      {backupNotice && (
        <div
          role={backupNotice.kind === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border px-4 py-3 text-sm flex items-center justify-between gap-4 ${
            backupNotice.kind === 'error'
              ? 'bg-danger-soft border-danger-border text-danger'
              : 'bg-accent-soft border-accent-border text-ink'
          }`}
        >
          <span>{backupNotice.message}</span>
          <button
            type="button"
            onClick={() => setBackupNotice(null)}
            className="text-xs font-medium underline underline-offset-2 shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Scale Filter Control */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filter studies by scale"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-surface-subtle rounded-full"
        >
          <button
            type="button"
            onClick={() => setScaleFilter('all')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 ${
              scaleFilter === 'all'
                ? 'bg-surface text-ink'
                : 'text-ink-muted hover:text-ink'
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
                className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 ${
                  scaleFilter === scale
                    ? 'bg-surface text-ink'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {SCALE_META[scale].shortLabel} ({count})
              </button>
            );
          })}
        </div>

        <p className="font-mono tabular-nums text-xs text-ink-muted">
          Showing {filtered.length} of {studies.length}
        </p>
      </div>

      {/* Empty State or Study List */}
      {studies.length === 0 ? (
        <div className="bg-surface border border-line rounded-xl p-10 sm:p-14 text-center max-w-2xl">
          <h2 className="font-serif text-2xl font-medium text-ink">
            Your ledger is still open at page one.
          </h2>
          <p className="mt-2.5 text-sm text-ink-muted leading-relaxed max-w-md mx-auto">
            Complete your first study on the Training Floor and advance to the
            next scenario to record your observations and calibration notes here.
          </p>
          <button
            type="button"
            onClick={onReturnToFloor}
            className="mt-6 px-5 py-2.5 text-sm font-medium text-accent-fg bg-accent-solid hover:bg-accent-solid-hover rounded-full transition-colors"
          >
            Return to Training Floor
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-surface border border-line rounded-xl p-10 text-center">
          <p className="text-sm text-ink-muted">
            No studies recorded yet in the{' '}
            {scaleFilter !== 'all' ? SCALE_META[scaleFilter].label : ''} scale.
          </p>
        </div>
      ) : (
        <div className="bg-surface border border-line rounded-xl divide-y divide-line-subtle overflow-hidden">
          {filtered.map((study) => {
            const isOpen = expandedId === study.id;
            const tier = AMBIGUITY_TIERS[study.scenario.ambiguityTier];

            return (
              <article key={study.id} className="p-6 sm:px-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
                      <span className="font-mono tabular-nums text-ink font-medium">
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
                          <span className="text-ochre font-medium">Refined</span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-1.5 font-serif text-xl font-medium text-ink">
                      {study.scenario.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-6 shrink-0">
                    <dl className="flex items-center gap-4 text-xs font-mono tabular-nums">
                      <div>
                        <dt className="text-[10px] text-ink-muted font-sans">
                          Grd
                        </dt>
                        <dd className="text-ink font-medium">
                          {study.finalScores.groundedness.toFixed(1)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] text-ink-muted font-sans">
                          Dep
                        </dt>
                        <dd className="text-ink font-medium">
                          {study.finalScores.depth.toFixed(1)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] text-ink-muted font-sans">
                          Aln
                        </dt>
                        <dd className="text-ink font-medium">
                          {study.finalScores.alignment.toFixed(1)}
                        </dd>
                      </div>
                    </dl>

                    <button
                      type="button"
                      onClick={() => onExpandedIdChange(isOpen ? null : study.id)}
                      aria-expanded={isOpen}
                      aria-label={`${isOpen ? 'Collapse' : 'Inspect'} Study ${study.scenario.studyNumber}: ${study.scenario.title}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover whitespace-nowrap shrink-0"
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
                  <div className="mt-5 pt-5 border-t border-line-subtle space-y-5 max-w-[68ch]">
                    <div>
                      <p className="text-xs font-medium text-ink-muted mb-1.5">
                        Scenario — {study.scenario.setting}
                      </p>
                      <p className="text-sm leading-relaxed text-ink-secondary">
                        {study.scenario.narrative}
                      </p>
                    </div>

                    <div className="space-y-4 pt-2">
                      {study.dialogue.map((entry) => (
                        <div
                          key={entry.id}
                          className="pt-3 border-t border-line-subtle"
                        >
                          <p className="text-xs font-medium text-ink-muted mb-1">
                            {entry.role === 'user'
                              ? entry.kind === 'hint_request'
                                ? 'Direction Requested'
                                : 'Your Observation'
                              : 'Mentor Reflection'}
                          </p>
                          <p className="text-sm leading-relaxed text-ink">
                            {entry.text}
                          </p>
                          {entry.inquiry && (
                            <p className="mt-2 font-serif text-[15px] italic text-ink-secondary">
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
