import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  BOILER_STATE_CHANGED_TRIGGER,
  boiler,
  resetBoiler,
  setBoilerReader,
} from '../src/devices/boiler.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { failingReader, fakeReader } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ host: '192.168.1.50' });
const declaration = (list, key) => manifest[list].find((entry) => entry.key === key);
const keysOf = (list) => (list ?? []).map((entry) => entry.key);

beforeEach(() => resetBoiler(fakeReader()));

test('refresh_boiler reads the boiler and returns the declared outputs', async () => {
  const outputs = await SCENE_ACTIONS.refresh_boiler(createFakeGladys(), { fields: {}, config });
  assert.deepEqual(outputs, { running: true, boiler_temperature: 65.3 });
  const declared = keysOf(declaration('scene_actions', 'refresh_boiler').outputs);
  for (const key of Object.keys(outputs)) {
    assert.ok(declared.includes(key), `output "${key}" is not declared`);
  }
});

test('refresh_boiler fails when the boiler is unreachable or not configured', async () => {
  resetBoiler(failingReader);
  await assert.rejects(
    SCENE_ACTIONS.refresh_boiler(createFakeGladys(), { fields: {}, config }),
    /ECONNREFUSED/,
  );
  await assert.rejects(
    SCENE_ACTIONS.refresh_boiler(createFakeGladys(), { fields: {}, config: normalizeConfig() }),
    /No boiler address/,
  );
});

test('trigger data only carries keys the trigger declares, as primitives', async () => {
  const fresh = createFakeGladys();
  await boiler.onPoll(fresh, config);
  setBoilerReader(fakeReader({ running: 0 }));
  await boiler.onPoll(fresh, config);
  const [event] = fresh.fake.sceneEvents;
  const trigger = declaration('scene_triggers', BOILER_STATE_CHANGED_TRIGGER);
  const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  for (const [key, value] of Object.entries(event.data)) {
    assert.ok(declared.includes(key), `data.${key} is not declared`);
    assert.ok(typeof value !== 'object', `data.${key} must be a primitive`);
  }
  const options = trigger.fields.find((f) => f.key === 'state').options.map((o) => o.value);
  assert.ok(options.includes(event.data.state));
});
