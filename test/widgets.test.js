import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { boiler, resetBoiler, setBoilerReader } from '../src/devices/boiler.js';
import { BOILER_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { failingReader, fakeReader } from './helpers.js';

const gladys = createFakeGladys();
const config = normalizeConfig({ host: '192.168.1.50' });
const widget = WIDGETS[BOILER_STATUS_WIDGET];
const getContent = () =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });
const statusOf = (content) => content.components.find((c) => c.type === 'status').items[0];

beforeEach(() => resetBoiler(fakeReader()));

test('the content is valid, whatever the boiler state', async () => {
  assert.deepEqual(validateWidgetContent(await getContent()), [], 'before any read');
  await boiler.onPoll(createFakeGladys(), config);
  assert.deepEqual(validateWidgetContent(await getContent()), [], 'running');
  setBoilerReader(fakeReader({ running: 0 }));
  await boiler.onPoll(createFakeGladys(), config);
  assert.deepEqual(validateWidgetContent(await getContent()), [], 'stopped');
  setBoilerReader(failingReader);
  await boiler.onPoll(createFakeGladys(), config).catch(() => {});
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), [], 'unreachable');
  assert.equal(statusOf(content).color, 'danger');
});

test('the status row shows the running plant', async () => {
  await boiler.onPoll(createFakeGladys(), config);
  assert.equal(statusOf(await getContent()).color, 'success');
});

test('the live tiles reference features the integration publishes', async () => {
  const ids = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = (await getContent()).components.filter((c) => c.device_feature);
  assert.ok(tiles.length >= 3);
  for (const tile of tiles) {
    assert.ok(ids.has(tile.device_feature), `unknown feature ${tile.device_feature}`);
  }
});

test('the refresh button reads the boiler and answers a short toast', async () => {
  const button = (await getContent()).components.find((c) => c.type === 'button');
  const fresh = createFakeGladys();
  const message = await widget.action(fresh, {
    actionKey: button.action.key,
    params: button.action.params,
    settings: {},
    config,
  });
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.ok(message[lang] && message[lang].length <= 200);
  }
  assert.equal(fresh.fake.lastState(`${boiler.deviceExternalId(fresh)}:running`), 1);
});

test('an unknown widget action fails, so the user sees the error', async () => {
  await assert.rejects(
    widget.action(gladys, { actionKey: 'unknown', params: {}, settings: {}, config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
