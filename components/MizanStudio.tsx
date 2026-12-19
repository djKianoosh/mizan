'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { OPENING_SCENARIO } from '@/lib/curriculum';
import {
  buildRangeMatrix,
  computeMasteryDegree,
  computeTriadAverages,
  determineNextAmbiguityTier,
  selectNextScale,
  validateObservationInput,
} from '@/lib/progression';
import {
  LocalStudioStorage,
  PersistedStudioState,
  STUDIO_SCHEMA_VERSION,
} from '@/lib/storage';
import {
  ActiveTab,
  AmbiguityTier,
  DialogueEntry,
  EvaluationPayload,
  ScaleType,
  Scenario,
  StudyRecord,
} from '@/lib/types';
import MethodView from './MethodView';
import RangeBalanceView from './RangeBalanceView';
import StudyLedgerView from './StudyLedgerView';
import TopBar, { StudioTheme } from './TopBar';
import TrainingFloor from './TrainingFloor';

const THEME_STORAGE_KEY = 'mizan.theme';
const VALID_TABS = new Set<ActiveTab>(['floor', 'range', 'ledger', 'method']);

function readTabFromUrl(): ActiveTab {
  if (typeof window === 'undefined') return 'floor';
  const view = new URLSearchParams(window.location.search).get('view');
  if (view && VALID_TABS.has(view as ActiveTab)) {
    return view as ActiveTab;
  }
  return 'floor';
}

function writeTabToUrl(tab: ActiveTab, replace = false): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (tab === 'floor') {
    url.searchParams.delete('view');
  } else {
    url.searchParams.set('view', tab);
  }
  const next = `${url.pathname}${url.search}${url.hash}`;
  if (replace) {
    window.history.replaceState({}, '', next);
  } else {
    window.history.pushState({}, '', next);
  }
}

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 11)}`;
}

export default function MizanStudio() {
  const storage = useMemo(() => new LocalStudioStorage(), []);

  const [activeTab, setActiveTab] = useState<ActiveTab>('floor');
  const [theme, setTheme] = useState<StudioTheme>('light');
  const [currentScenario, setCurrentScenario] =
    useState<Scenario>(OPENING_SCENARIO);
  const [currentDialogue, setCurrentDialogue] = useState<DialogueEntry[]>([]);
  const [completedStudies, setCompletedStudies] = useState<StudyRecord[]>([]);
  const [currentTier, setCurrentTier] = useState<AmbiguityTier>(1);
  const [welcomeDismissed, setWelcomeDismissed] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const [draft, setDraft] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [lastFailedAction, setLastFailedAction] = useState<(() => void) | null>(
    null
  );
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isGeneratingScenario, setIsGeneratingScenario] = useState(false);
  const [ledgerExpandedId, setLedgerExpandedId] = useState<string | null>(null);

  const composerRef = useRef<HTMLTextAreaElement | null>(null);

  // Sync URL query param + theme + hydrate local-first storage after mount
  useEffect(() => {
    let cancelled = false;

    queueMicrotask(() => {
      if (cancelled) return;
      const initialTab = readTabFromUrl();
      setActiveTab(initialTab);
      const domTheme = document.documentElement.dataset.theme;
      setTheme(domTheme === 'dark' ? 'dark' : 'light');
    });

    const handlePopState = () => {
      setActiveTab(readTabFromUrl());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', handlePopState);

    void storage
      .load()
      .then((persisted) => {
        if (cancelled) return;
        if (persisted) {
          setCurrentScenario(persisted.currentScenario);
          setCurrentDialogue(persisted.currentDialogue);
          setCompletedStudies(persisted.completedStudies);
          setCurrentTier(persisted.currentTier);
          if (typeof persisted.draft === 'string') {
            setDraft(persisted.draft);
          }
          if (typeof persisted.welcomeDismissed === 'boolean') {
            setWelcomeDismissed(persisted.welcomeDismissed);
          }
        }
      })
      .catch(() => {
        // Keep clean initial state if storage cannot be read
      })
      .finally(() => {
        if (!cancelled) {
          setHydrated(true);
        }
      });

    return () => {
      cancelled = true;
      window.removeEventListener('popstate', handlePopState);
    };
  }, [storage]);

  const snapshotState: PersistedStudioState = useMemo(
    () => ({
      schemaVersion: STUDIO_SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
      currentScenario,
      currentDialogue,
      completedStudies,
      currentTier,
      draft,
      welcomeDismissed,
    }),
    [
      currentScenario,
      currentDialogue,
      completedStudies,
      currentTier,
      draft,
      welcomeDismissed,
    ]
  );

  // Persist changes to IndexedDB (with localStorage fallback) after hydration
  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      void storage.save(snapshotState);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [hydrated, storage, snapshotState]);

  const navigateToTab = useCallback((tab: ActiveTab) => {
    setActiveTab(tab);
    writeTabToUrl(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: StudioTheme = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const triadScores = useMemo(
    () => computeTriadAverages(completedStudies),
    [completedStudies]
  );

  const degreeProgress = useMemo(
    () => computeMasteryDegree(completedStudies),
    [completedStudies]
  );

  const rangeCells = useMemo(
    () => buildRangeMatrix(completedStudies),
    [completedStudies]
  );

  const refinedCount = useMemo(
    () => completedStudies.filter((s) => s.refined).length,
    [completedStudies]
  );

  const latestMentorEntry = useMemo(() => {
    for (let i = currentDialogue.length - 1; i >= 0; i--) {
      if (currentDialogue[i].role === 'mentor') {
        return currentDialogue[i];
      }
    }
    return null;
  }, [currentDialogue]);

  const canAdvance = Boolean(latestMentorEntry?.readyToAdvance);
  const hasUnfinishedDialogue = currentDialogue.length > 0 && !canAdvance;

  const runEvaluation = async (
    textToSubmit: string,
    isHintRequest: boolean,
    priorDialogue: DialogueEntry[]
  ) => {
    setApiError(null);
    setLastFailedAction(null);
    setIsEvaluating(true);

    try {
      const res = await fetch('/api/mentor/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenario: currentScenario,
          dialogue: priorDialogue,
          userText: textToSubmit,
          isHintRequest,
          studiesCompleted: completedStudies.length,
        }),
      });

      const data = (await res.json()) as EvaluationPayload & { error?: string };

      if (!res.ok) {
        throw new Error(
          data.error || 'Unable to evaluate your observation right now.'
        );
      }

      const userEntry: DialogueEntry = {
        id: makeId('u'),
        role: 'user',
        kind: isHintRequest ? 'hint_request' : 'observation',
        text: isHintRequest
          ? 'I am not yet seeing an angle here. Point me toward a direction of inquiry.'
          : textToSubmit,
        timestamp: new Date().toISOString(),
      };

      const mentorEntry: DialogueEntry = {
        id: makeId('m'),
        role: 'mentor',
        kind:
          isHintRequest || !data.readyToAdvance ? 'direction' : 'reflection',
        text: data.reflection,
        inquiry: data.inquiry,
        traditionLens: data.traditionLens,
        scores: isHintRequest ? undefined : data.scores,
        criterionNotes: isHintRequest ? undefined : data.criterionNotes,
        classification: data.classification,
        readyToAdvance: data.readyToAdvance,
        timestamp: new Date().toISOString(),
      };

      setCurrentDialogue((prev) => [...prev, userEntry, mentorEntry]);
      if (!isHintRequest) {
        setDraft('');
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to reach the mentor right now.';
      setApiError(msg);
      setLastFailedAction(() => () => {
        void runEvaluation(textToSubmit, isHintRequest, priorDialogue);
      });
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleSubmitObservation = () => {
    const check = validateObservationInput(draft);
    if (!check.valid) {
      setValidationError(check.error);
      composerRef.current?.focus();
      return;
    }
    setValidationError(null);
    void runEvaluation(draft.trim(), false, currentDialogue);
  };

  const handleRequestDirection = () => {
    setValidationError(null);
    void runEvaluation('', true, currentDialogue);
  };

  const handleRefineStudy = () => {
    composerRef.current?.focus();
    composerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const archiveAndAdvance = async (preferredScale?: ScaleType) => {
    setApiError(null);
    setLastFailedAction(null);
    setValidationError(null);

    let updatedStudies = completedStudies;
    let nextTier = currentTier;

    if (canAdvance && latestMentorEntry) {
      const evaluatedTurns = currentDialogue.filter(
        (d) => d.role === 'mentor' && d.kind === 'reflection' && d.scores
      );
      const userObservationCount = currentDialogue.filter(
        (d) => d.role === 'user' && d.kind === 'observation'
      ).length;
      const finalScores = evaluatedTurns[evaluatedTurns.length - 1]?.scores ?? {
        groundedness: 3.5,
        depth: 3.5,
        alignment: 3.5,
      };
      const record: StudyRecord = {
        id: makeId(`record-${currentScenario.id}`),
        scenario: currentScenario,
        dialogue: currentDialogue,
        finalScores,
        traditionLens: latestMentorEntry.traditionLens || 'Practical Craft',
        refined: userObservationCount >= 2,
        turnsTaken: userObservationCount,
        completedAt: new Date().toISOString(),
      };
      updatedStudies = [...completedStudies, record];
      nextTier = determineNextAmbiguityTier(currentTier, updatedStudies);
      setCompletedStudies(updatedStudies);
      setCurrentTier(nextTier);
    }

    const recentScales: ScaleType[] = [
      ...updatedStudies.map((s) => s.scenario.scale),
      currentScenario.scale,
    ];
    const nextScale = selectNextScale(recentScales, preferredScale);
    const nextStudyNumber = updatedStudies.length + 1;
    const recentTitles = [
      ...updatedStudies.map((s) => s.scenario.title),
      currentScenario.title,
    ];
    const recentSettings = [
      ...updatedStudies.map((s) => s.scenario.setting),
      currentScenario.setting,
    ];
    const rollingTriad = computeTriadAverages(updatedStudies);
    const triadSummary =
      updatedStudies.length > 0
        ? `Rolling Triad across ${updatedStudies.length} studies — Groundedness ${rollingTriad.groundedness.toFixed(1)}, Depth ${rollingTriad.depth.toFixed(1)}, Alignment ${rollingTriad.alignment.toFixed(1)}.`
        : 'Early training session; keep ambiguity calibrated and vivid.';

    setIsGeneratingScenario(true);
    setActiveTab('floor');
    writeTabToUrl('floor');

    try {
      const res = await fetch('/api/mentor/scenario', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studyNumber: nextStudyNumber,
          scale: nextScale,
          ambiguityTier: nextTier,
          recentTitles,
          recentSettings,
          triadSummary,
        }),
      });

      const data = (await res.json()) as { scenario?: Scenario; error?: string };
      if (!res.ok || !data.scenario) {
        throw new Error(
          data.error || 'Unable to compose the next scenario right now.'
        );
      }

      setCurrentScenario(data.scenario);
      setCurrentDialogue([]);
      setDraft('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to load the next scenario right now.';
      setApiError(msg);
      setLastFailedAction(() => () => {
        void archiveAndAdvance(preferredScale);
      });
    } finally {
      setIsGeneratingScenario(false);
    }
  };

  const handlePracticeScale = (scale: ScaleType) => {
    void archiveAndAdvance(scale);
  };

  const handleOpenLedgerStudy = (studyId: string) => {
    setLedgerExpandedId(studyId);
    navigateToTab('ledger');
  };

  const handleImportBackup = (state: PersistedStudioState) => {
    setCurrentScenario(state.currentScenario);
    setCurrentDialogue(state.currentDialogue);
    setCompletedStudies(state.completedStudies);
    setCurrentTier(state.currentTier);
    setDraft(state.draft ?? '');
    setWelcomeDismissed(Boolean(state.welcomeDismissed));
    setValidationError(null);
    setApiError(null);
    setLastFailedAction(null);
    setLedgerExpandedId(null);
    void storage.save(state);
  };

  const handleResetPractice = () => {
    setCompletedStudies([]);
    setCurrentScenario(OPENING_SCENARIO);
    setCurrentDialogue([]);
    setCurrentTier(1);
    setDraft('');
    setWelcomeDismissed(false);
    setValidationError(null);
    setApiError(null);
    setLastFailedAction(null);
    setLedgerExpandedId(null);
    void storage.clear();
    navigateToTab('floor');
  };

  const topBarPrimaryLabel: string | null =
    activeTab !== 'floor'
      ? 'Training Floor'
      : canAdvance
        ? 'Next Scenario'
        : null;

  const handleTopBarPrimary = () => {
    if (activeTab !== 'floor') {
      navigateToTab('floor');
      return;
    }
    if (canAdvance) {
      void archiveAndAdvance();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <TopBar
        activeTab={activeTab}
        onSelectTab={navigateToTab}
        onPrimaryAction={handleTopBarPrimary}
        primaryLabel={topBarPrimaryLabel}
        primaryDisabled={isGeneratingScenario || isEvaluating}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {activeTab === 'floor' && (
            <motion.div
              key="floor"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              <TrainingFloor
                scenario={currentScenario}
                dialogue={currentDialogue}
                draft={draft}
                onDraftChange={(val) => {
                  setDraft(val);
                  if (validationError) setValidationError(null);
                }}
                validationError={validationError}
                apiError={apiError}
                onRetryLastAction={lastFailedAction}
                isEvaluating={isEvaluating}
                isGeneratingScenario={isGeneratingScenario}
                canAdvance={canAdvance}
                studiesCompleted={completedStudies.length}
                refinedCount={refinedCount}
                currentTier={currentTier}
                triadScores={triadScores}
                degreeProgress={degreeProgress}
                rangeCells={rangeCells}
                welcomeDismissed={welcomeDismissed}
                onDismissWelcome={() => setWelcomeDismissed(true)}
                composerRef={composerRef}
                onSubmitObservation={handleSubmitObservation}
                onRequestDirection={handleRequestDirection}
                onRefineStudy={handleRefineStudy}
                onNextScenario={() => void archiveAndAdvance()}
                onOpenRange={() => navigateToTab('range')}
              />
            </motion.div>
          )}

          {activeTab === 'range' && (
            <motion.div
              key="range"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              <RangeBalanceView
                studies={completedStudies}
                triadScores={triadScores}
                degreeProgress={degreeProgress}
                currentTier={currentTier}
                activeScale={currentScenario.scale}
                activeStudyNumber={currentScenario.studyNumber}
                hasUnfinishedDialogue={hasUnfinishedDialogue}
                rangeCells={rangeCells}
                onPracticeScale={handlePracticeScale}
                onOpenLedgerStudy={handleOpenLedgerStudy}
              />
            </motion.div>
          )}

          {activeTab === 'ledger' && (
            <motion.div
              key="ledger"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              <StudyLedgerView
                studies={completedStudies}
                currentStateForBackup={snapshotState}
                expandedId={ledgerExpandedId}
                onExpandedIdChange={setLedgerExpandedId}
                onReturnToFloor={() => navigateToTab('floor')}
                onResetPractice={handleResetPractice}
                onImportBackup={handleImportBackup}
              />
            </motion.div>
          )}

          {activeTab === 'method' && (
            <motion.div
              key="method"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              <MethodView onReturnToFloor={() => navigateToTab('floor')} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-16 border-t border-line bg-canvas">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
          <p className="font-serif text-sm text-ink">Mizan</p>
          <p>Grounded perception practiced with patience and clarity.</p>
        </div>
      </footer>
    </div>
  );
}
