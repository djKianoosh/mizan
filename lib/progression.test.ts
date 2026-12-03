import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRangeMatrix,
  computeMasteryDegree,
  computeTriadAverages,
  determineNextAmbiguityTier,
  formatLedgerMarkdown,
  normalizeScores,
  selectNextScale,
  validateObservationInput,
} from './progression';
import { AmbiguityTier, ScaleType, StudyRecord } from './types';

function makeStudy(
  index: number,
  scale: ScaleType,
  tier: AmbiguityTier,
  scores: [number, number, number],
  refined = false
): StudyRecord {
  return {
    id: `study-${index}`,
    scenario: {
      id: `scen-${index}`,
      studyNumber: index,
      title: `Scenario ${index}`,
      scale,
      ambiguityTier: tier,
      setting: 'Quiet room',
      narrative: 'A concise ambiguous scenario unfolds across several sentences.',
      invitation: 'Name one positive aspect.',
    },
    dialogue: [
      {
        id: `u-${index}`,
        role: 'user',
        kind: 'observation',
        text: 'The pause gives everyone time to speak honestly without pressure.',
        timestamp: '2026-12-02T10:00:00Z',
      },
      {
        id: `m-${index}`,
        role: 'mentor',
        kind: 'reflection',
        text: 'You noticed the unclaimed space rather than rushing past it.',
        inquiry: 'What might happen if you ask rather than assert?',
        timestamp: '2026-12-02T10:01:00Z',
      },
    ],
    finalScores: {
      groundedness: scores[0],
      depth: scores[1],
      alignment: scores[2],
    },
    traditionLens: 'Wu Wei',
    refined,
    turnsTaken: refined ? 2 : 1,
    completedAt: '2026-12-02T10:05:00Z',
  };
}

test('validateObservationInput rejects empty, overly terse, and overly long inputs', () => {
  assert.equal(validateObservationInput('').valid, false);
  assert.equal(validateObservationInput('   ').valid, false);
  assert.equal(validateObservationInput('good idea').valid, false);
  assert.equal(validateObservationInput('a'.repeat(2005)).valid, false);
  assert.equal(
    validateObservationInput(
      'She left hand-annotated photos that reveal how she thinks.'
    ).valid,
    true
  );
});

test('normalizeScores clamps values safely between 1 and 5', () => {
  assert.deepEqual(
    normalizeScores({ groundedness: 7, depth: 0, alignment: 4.26 }),
    { groundedness: 5, depth: 1, alignment: 4.3 }
  );
});

test('computeTriadAverages returns zeros for empty history and weighted averages otherwise', () => {
  assert.deepEqual(computeTriadAverages([]), {
    groundedness: 0,
    depth: 0,
    alignment: 0,
  });

  const studies = [
    makeStudy(1, 'interpersonal', 1, [3, 3, 3]),
    makeStudy(2, 'intimate', 1, [5, 4, 5]),
  ];
  const avg = computeTriadAverages(studies);
  assert.ok(avg.groundedness > 4.0 && avg.groundedness <= 4.3);
  assert.ok(avg.depth >= 3.5 && avg.depth <= 3.7);
  assert.ok(avg.alignment > 4.0 && avg.alignment <= 4.3);
});

test('determineNextAmbiguityTier steps up on strong responses and eases on sustained low scores', () => {
  const strong = [makeStudy(1, 'interpersonal', 1, [4.2, 4.1, 4.0])];
  assert.equal(determineNextAmbiguityTier(1, strong), 2);

  const steady = [
    makeStudy(1, 'interpersonal', 2, [3.3, 3.2, 3.4]),
    makeStudy(2, 'intimate', 2, [3.4, 3.1, 3.3]),
  ];
  assert.equal(determineNextAmbiguityTier(2, steady), 2);

  const struggling = [
    makeStudy(1, 'interpersonal', 3, [2.0, 2.1, 2.2]),
    makeStudy(2, 'intimate', 3, [2.2, 2.0, 2.1]),
  ];
  assert.equal(determineNextAmbiguityTier(3, struggling), 2);
});

test('selectNextScale avoids back-to-back repetition and balances underrepresented scales', () => {
  const next = selectNextScale(['interpersonal']);
  assert.notEqual(next, 'interpersonal');

  const balanced = selectNextScale([
    'interpersonal',
    'intimate',
    'organizational',
  ]);
  assert.equal(balanced, 'speculative');

  assert.equal(
    selectNextScale(['interpersonal'], 'interpersonal'),
    'interpersonal'
  );
});

test('computeMasteryDegree advances only when all criteria are satisfied', () => {
  const initial = computeMasteryDegree([]);
  assert.equal(initial.current.id, 'novice-observer');
  assert.equal(initial.next?.id, 'steady-eye');

  // 3 studies, 2 scales, avg >= 3.2, 1 refined -> Steady Eye
  const steadyStudies = [
    makeStudy(1, 'interpersonal', 1, [3.8, 3.5, 3.7], true),
    makeStudy(2, 'intimate', 2, [3.6, 3.4, 3.8], false),
    makeStudy(3, 'interpersonal', 2, [3.9, 3.7, 3.6], false),
  ];
  const degree = computeMasteryDegree(steadyStudies);
  assert.equal(degree.current.id, 'steady-eye');
  assert.equal(degree.next?.id, 'quiet-lever');
});

test('buildRangeMatrix generates 20 cells and counts completed & refined studies', () => {
  const studies = [
    makeStudy(1, 'interpersonal', 1, [4, 4, 4], true),
    makeStudy(2, 'interpersonal', 1, [3.5, 3.5, 3.5], false),
    makeStudy(3, 'speculative', 3, [4.2, 4.0, 4.1], true),
  ];
  const cells = buildRangeMatrix(studies);
  assert.equal(cells.length, 20);

  const cell1 = cells.find((c) => c.scale === 'interpersonal' && c.tier === 1);
  assert.equal(cell1?.count, 2);
  assert.equal(cell1?.refinedCount, 1);

  const cellSpec = cells.find((c) => c.scale === 'speculative' && c.tier === 3);
  assert.equal(cellSpec?.count, 1);
  assert.equal(cellSpec?.refinedCount, 1);
});

test('formatLedgerMarkdown outputs clean human-readable archival markdown', () => {
  const md = formatLedgerMarkdown([
    makeStudy(1, 'interpersonal', 1, [4.1, 3.8, 4.0], true),
  ]);
  assert.ok(md.includes('# Mizan — Study Ledger'));
  assert.ok(md.includes('Study 01: Scenario 1'));
  assert.ok(md.includes('Refined'));
});
