import { ALL_SCALES, MASTERY_DEGREES } from './curriculum';
import {
  AmbiguityTier,
  DegreeProgress,
  RangeCell,
  ScaleType,
  StudyRecord,
  TriadScores,
} from './types';

export interface ValidationResult {
  valid: boolean;
  error: string | null;
}

export function validateObservationInput(raw: string): ValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      error: 'Write at least one concrete angle before submitting.',
    };
  }
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (trimmed.length < 12 || words.length < 3) {
    return {
      valid: false,
      error: 'Say a little more—name what you notice and why it holds up.',
    };
  }
  if (trimmed.length > 2000) {
    return {
      valid: false,
      error: 'Keep your observation concise (under 2,000 characters).',
    };
  }
  return { valid: true, error: null };
}

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 3;
  return Math.max(1, Math.min(5, Math.round(value * 10) / 10));
}

export function normalizeScores(scores: Partial<TriadScores>): TriadScores {
  return {
    groundedness: clampScore(scores.groundedness ?? 3),
    depth: clampScore(scores.depth ?? 3),
    alignment: clampScore(scores.alignment ?? 3),
  };
}

export function computeTriadAverages(studies: StudyRecord[]): TriadScores {
  if (studies.length === 0) {
    return { groundedness: 0, depth: 0, alignment: 0 };
  }

  // Slight recency weighting so recent growth reflects cleanly while preserving history
  let weightSum = 0;
  let gSum = 0;
  let dSum = 0;
  let aSum = 0;

  studies.forEach((study, idx) => {
    const recencyWeight = 1 + (idx / Math.max(1, studies.length)) * 0.5;
    weightSum += recencyWeight;
    gSum += study.finalScores.groundedness * recencyWeight;
    dSum += study.finalScores.depth * recencyWeight;
    aSum += study.finalScores.alignment * recencyWeight;
  });

  return {
    groundedness: Math.round((gSum / weightSum) * 10) / 10,
    depth: Math.round((dSum / weightSum) * 10) / 10,
    alignment: Math.round((aSum / weightSum) * 10) / 10,
  };
}

export function getOverallTriadMean(scores: TriadScores): number {
  if (scores.groundedness === 0 && scores.depth === 0 && scores.alignment === 0) {
    return 0;
  }
  return (
    Math.round(
      ((scores.groundedness + scores.depth + scores.alignment) / 3) * 10
    ) / 10
  );
}

export function determineNextAmbiguityTier(
  currentTier: AmbiguityTier,
  studies: StudyRecord[]
): AmbiguityTier {
  if (studies.length === 0) return currentTier;

  const recent = studies.slice(-2);
  const recentMeans = recent.map((s) => getOverallTriadMean(s.finalScores));
  const latestMean = recentMeans[recentMeans.length - 1];
  const avgRecent =
    recentMeans.reduce((acc, v) => acc + v, 0) / recentMeans.length;

  // Step up if user shows strong, sustained discernment
  if (
    currentTier < 5 &&
    ((recent.length === 1 && latestMean >= 4.0) ||
      (recent.length >= 2 && avgRecent >= 3.85 && latestMean >= 3.7))
  ) {
    return (currentTier + 1) as AmbiguityTier;
  }

  // Ease load gently if struggling across two studies
  if (currentTier > 1 && recent.length >= 2 && avgRecent <= 2.4) {
    return (currentTier - 1) as AmbiguityTier;
  }

  return currentTier;
}

export function selectNextScale(
  recentScales: ScaleType[],
  preferredScale?: ScaleType
): ScaleType {
  if (preferredScale) {
    return preferredScale;
  }

  const lastScale = recentScales[recentScales.length - 1];
  const counts: Record<ScaleType, number> = {
    intimate: 0,
    interpersonal: 0,
    organizational: 0,
    speculative: 0,
  };

  for (const s of recentScales) {
    counts[s] += 1;
  }

  // Avoid repeating the immediately preceding scale; favor least-practiced scales
  const candidates = ALL_SCALES.filter((s) => s !== lastScale);
  candidates.sort((a, b) => counts[a] - counts[b]);

  return candidates[0] ?? 'intimate';
}

export function computeMasteryDegree(studies: StudyRecord[]): DegreeProgress {
  const studyCount = studies.length;
  const refinedCount = studies.filter((s) => s.refined).length;
  const triad = computeTriadAverages(studies);
  const avgScore = getOverallTriadMean(triad);
  const scalesCovered = new Set(studies.map((s) => s.scenario.scale)).size;

  let currentIndex = 0;
  for (let i = 0; i < MASTERY_DEGREES.length; i++) {
    const deg = MASTERY_DEGREES[i];
    const meets =
      studyCount >= deg.minStudies &&
      refinedCount >= deg.minRefined &&
      avgScore >= deg.minAverageScore &&
      scalesCovered >= deg.minScalesCovered;
    if (meets) {
      currentIndex = i;
    }
  }

  const current = MASTERY_DEGREES[currentIndex];
  const next = MASTERY_DEGREES[currentIndex + 1] ?? null;

  if (!next) {
    return {
      current,
      next: null,
      progressRatio: 1,
      requirementsSummary: 'All five practice degrees attained.',
    };
  }

  const parts: number[] = [
    next.minStudies > 0 ? Math.min(1, studyCount / next.minStudies) : 1,
    next.minRefined > 0 ? Math.min(1, refinedCount / next.minRefined) : 1,
    next.minAverageScore > 0
      ? Math.min(1, avgScore / next.minAverageScore)
      : 1,
    next.minScalesCovered > 0
      ? Math.min(1, scalesCovered / next.minScalesCovered)
      : 1,
  ];
  const progressRatio =
    Math.round((parts.reduce((a, b) => a + b, 0) / parts.length) * 100) / 100;

  const missing: string[] = [];
  if (studyCount < next.minStudies) {
    missing.push(`${next.minStudies - studyCount} more ${next.minStudies - studyCount === 1 ? 'study' : 'studies'}`);
  }
  if (refinedCount < next.minRefined) {
    missing.push(`${next.minRefined - refinedCount} refined ${next.minRefined - refinedCount === 1 ? 'study' : 'studies'}`);
  }
  if (scalesCovered < next.minScalesCovered) {
    missing.push(`${next.minScalesCovered} scales practiced`);
  }
  if (avgScore < next.minAverageScore) {
    missing.push(`triad average ${next.minAverageScore.toFixed(1)}`);
  }

  return {
    current,
    next,
    progressRatio,
    requirementsSummary:
      missing.length > 0
        ? `Toward ${next.title}: ${missing.join(' · ')}`
        : `Ready for ${next.title}`,
  };
}

export function buildRangeMatrix(studies: StudyRecord[]): RangeCell[] {
  const tiers: AmbiguityTier[] = [1, 2, 3, 4, 5];
  const cells: RangeCell[] = [];

  for (const scale of ALL_SCALES) {
    for (const tier of tiers) {
      const matching = studies.filter(
        (s) => s.scenario.scale === scale && s.scenario.ambiguityTier === tier
      );
      cells.push({
        scale,
        tier,
        count: matching.length,
        refinedCount: matching.filter((s) => s.refined).length,
        studyIds: matching.map((s) => s.id),
      });
    }
  }

  return cells;
}

export function formatLedgerMarkdown(studies: StudyRecord[]): string {
  const triad = computeTriadAverages(studies);
  const degree = computeMasteryDegree(studies);
  const lines: string[] = [
    '# Mizan — Study Ledger',
    '',
    `Degree: ${degree.current.title} (${degree.current.epithet})`,
    `Studies Completed: ${studies.length} | Refined: ${studies.filter((s) => s.refined).length}`,
    `Triad Averages: Groundedness ${triad.groundedness.toFixed(1)} · Depth ${triad.depth.toFixed(1)} · Alignment ${triad.alignment.toFixed(1)}`,
    '',
    '---',
    '',
  ];

  for (const study of studies) {
    lines.push(
      `## Study ${String(study.scenario.studyNumber).padStart(2, '0')}: ${study.scenario.title}`
    );
    lines.push(
      `Scale: ${study.scenario.scale} · Tier ${study.scenario.ambiguityTier} · Lens: ${study.traditionLens}${study.refined ? ' · Refined' : ''}`
    );
    lines.push(
      `Calibration: Groundedness ${study.finalScores.groundedness.toFixed(1)} · Depth ${study.finalScores.depth.toFixed(1)} · Alignment ${study.finalScores.alignment.toFixed(1)}`
    );
    lines.push('');
    lines.push(study.scenario.narrative);
    lines.push('');

    for (const entry of study.dialogue) {
      if (entry.role === 'user') {
        lines.push(`**Observation:** ${entry.text}`);
      } else {
        lines.push(`**Mentor:** ${entry.text}`);
        if (entry.inquiry) {
          lines.push(`*Inquiry:* ${entry.inquiry}`);
        }
      }
      lines.push('');
    }
    lines.push('---', '');
  }

  return lines.join('\n');
}
