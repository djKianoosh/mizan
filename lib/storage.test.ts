import test from 'node:test';
import assert from 'node:assert/strict';
import { OPENING_SCENARIO } from './curriculum';
import {
  PersistedStudioState,
  STUDIO_SCHEMA_VERSION,
  parseStudioBackup,
  serializeStudioBackup,
} from './storage';

const SAMPLE_STATE: PersistedStudioState = {
  schemaVersion: STUDIO_SCHEMA_VERSION,
  updatedAt: '2026-12-19T12:00:00.000Z',
  currentScenario: OPENING_SCENARIO,
  currentDialogue: [
    {
      id: 'u-1',
      role: 'user',
      kind: 'observation',
      text: 'The hand-annotated site photos give me a direct view of how the colleague reasoned.',
      timestamp: '2026-12-19T12:01:00.000Z',
    },
  ],
  completedStudies: [],
  currentTier: 2,
  draft: 'Checking the junior drafters first.',
  welcomeDismissed: true,
};

test('serializeStudioBackup and parseStudioBackup round-trip cleanly', () => {
  const json = serializeStudioBackup(SAMPLE_STATE);
  const parsed = parseStudioBackup(json);

  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.state.schemaVersion, STUDIO_SCHEMA_VERSION);
  assert.equal(parsed.state.currentScenario.id, OPENING_SCENARIO.id);
  assert.equal(parsed.state.currentDialogue.length, 1);
  assert.equal(parsed.state.currentTier, 2);
  assert.equal(parsed.state.draft, 'Checking the junior drafters first.');
  assert.equal(parsed.state.welcomeDismissed, true);
});

test('parseStudioBackup migrates legacy bare v1 payloads cleanly', () => {
  const legacyV1 = JSON.stringify({
    currentScenario: OPENING_SCENARIO,
    currentDialogue: [],
    completedStudies: [],
    currentTier: 1,
  });

  const parsed = parseStudioBackup(legacyV1);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.state.schemaVersion, STUDIO_SCHEMA_VERSION);
  assert.equal(parsed.state.currentTier, 1);
  assert.equal(parsed.state.welcomeDismissed, false);
});

test('parseStudioBackup rejects malformed JSON and invalid payloads', () => {
  const badJson = parseStudioBackup('{not valid json');
  assert.equal(badJson.ok, false);

  const wrongApp = parseStudioBackup(
    JSON.stringify({ app: 'other-app', state: SAMPLE_STATE })
  );
  assert.equal(wrongApp.ok, false);

  const badTier = parseStudioBackup(
    JSON.stringify({
      currentScenario: OPENING_SCENARIO,
      currentDialogue: [],
      completedStudies: [],
      currentTier: 9,
    })
  );
  assert.equal(badTier.ok, false);

  const missingScenario = parseStudioBackup(
    JSON.stringify({
      currentDialogue: [],
      completedStudies: [],
      currentTier: 1,
    })
  );
  assert.equal(missingScenario.ok, false);
});
