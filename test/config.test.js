import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig keeps user values and trims the host', () => {
  const config = normalizeConfig({ host: ' 192.168.1.50 ', port: 1502, unit_id: 2 });
  assert.equal(config.host, '192.168.1.50');
  assert.equal(config.port, 1502);
  assert.equal(config.unit_id, 2);
});

test('normalizeConfig coerces numeric strings coming from a form', () => {
  const config = normalizeConfig({ port: '502', poll_frequency: '600' });
  assert.equal(config.port, 502);
  assert.equal(config.poll_frequency, 600);
});

test('normalizeConfig falls back to the default for a non-numeric value', () => {
  assert.equal(normalizeConfig({ port: 'abc' }).port, DEFAULT_CONFIG.port);
  assert.equal(normalizeConfig({}).poll_frequency, DEFAULT_CONFIG.poll_frequency);
});
