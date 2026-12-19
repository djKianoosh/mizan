import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractApiErrorMessage,
  isQuotaExhaustedError,
  isTransientHighDemandError,
} from './gemini';

test('isQuotaExhaustedError detects 429 RESOURCE_EXHAUSTED payloads', () => {
  const sample429 = new Error(
    '{"error":{"code":429,"message":"You exceeded your current quota","status":"RESOURCE_EXHAUSTED"}}'
  );
  assert.equal(isQuotaExhaustedError(sample429), true);
  assert.equal(isQuotaExhaustedError(new Error('network reset')), false);
});

test('isTransientHighDemandError detects 503 UNAVAILABLE spikes', () => {
  const sample503 = new Error(
    '{"error":{"code":503,"message":"This model is currently experiencing high demand.","status":"UNAVAILABLE"}}'
  );
  assert.equal(isTransientHighDemandError(sample503), true);
  assert.equal(isTransientHighDemandError(new Error('429 RESOURCE_EXHAUSTED')), false);
});

test('extractApiErrorMessage classifies 429 with GEMINI_API_KEY env guidance', () => {
  const res = extractApiErrorMessage(new Error('429 RESOURCE_EXHAUSTED'));
  assert.equal(res.status, 429);
  assert.ok(res.message.includes('GEMINI_API_KEY'));
  assert.equal(res.message.includes('Settings > Secrets'), false);
});

test('extractApiErrorMessage classifies missing GEMINI_API_KEY as 503 without leaking AI Studio phrasing', () => {
  const res = extractApiErrorMessage(
    new Error(
      'GEMINI_API_KEY is not configured. Set the GEMINI_API_KEY environment variable to enable the mentor engine.'
    )
  );
  assert.equal(res.status, 503);
  assert.ok(res.message.includes('GEMINI_API_KEY'));
  assert.equal(res.message.includes('Settings > Secrets'), false);
});
