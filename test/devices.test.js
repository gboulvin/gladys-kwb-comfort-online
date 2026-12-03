import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES, DEVICE_TRANSPORTS } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  buildTransportEntries,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import {
  BOILER_STATE_CHANGED_TRIGGER,
  BOILER_UNREACHABLE_TRIGGER,
  boiler,
  resetBoiler,
  setBoilerReader,
} from '../src/devices/boiler.js';
import { normalizeConfig } from '../src/config.js';
import { failingReader, fakeReader } from './helpers.js';

const gladys = createFakeGladys();
const config = normalizeConfig({ host: '192.168.1.50' });

beforeEach(() => resetBoiler(fakeReader()));

test('Gladys accepts the discovery payload', async () => {
  const fresh = createFakeGladys();
  await fresh.publishDiscoveredDevices(buildDiscoveredDevices(fresh, config));
  assert.equal(fresh.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
});

test('every feature carries the columns Gladys needs to create it', () => {
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const feature of device.features) {
      const where = `${device.name} / ${feature.name}`;
      assert.ok(feature.name, `${where}: name`);
      assert.ok(Number.isFinite(feature.min), `${where}: min`);
      assert.ok(Number.isFinite(feature.max), `${where}: max`);
      assert.ok(feature.min <= feature.max, `${where}: min <= max`);
      assert.equal(feature.read_only, true, `${where}: read_only`);
      assert.equal(typeof feature.has_feedback, 'boolean', `${where}: has_feedback`);
    }
  }
});

test('the boiler is polled once a minute and external ids are unique', () => {
  const [device] = buildDiscoveredDevices(gladys, config);
  assert.equal(device.poll_frequency, DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(device.should_poll, true);
  const ids = device.features.map((f) => f.external_id);
  assert.equal(new Set(ids).size, ids.length);
});

test('findBlueprintByDevice routes an external_id to its blueprint', () => {
  const external_id = boiler.deviceExternalId(gladys);
  assert.equal(findBlueprintByDevice(gladys, { external_id }), boiler);
  assert.equal(findBlueprintByDevice(gladys, { external_id: 'nope' }), undefined);
});

test('the poller reads at the interval of the config', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const fresh = createFakeGladys();
  const pollDevice = createPoller();
  const device = { external_id: boiler.deviceExternalId(fresh) };
  const everyFive = normalizeConfig({ host: 'h', poll_frequency: 300 });
  assert.equal(await pollDevice(fresh, device, everyFive), true);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await pollDevice(fresh, device, everyFive), false);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES * 4);
  assert.equal(await pollDevice(fresh, device, everyFive), true);
});

test('a poll publishes every value, and no event for the first read', async () => {
  const fresh = createFakeGladys();
  await boiler.onPoll(fresh, config);
  const id = (key) => `${boiler.deviceExternalId(fresh)}:${key}`;
  assert.equal(fresh.fake.lastState(id('flow_temperature')), 65.3);
  assert.equal(fresh.fake.lastState(id('running')), 1);
  assert.equal(fresh.fake.sceneEvents.length, 0);
  assert.equal(fresh.fake.connectionStatus.connected, true);
});

test('a poll without a configured host reads nothing', async () => {
  const fresh = createFakeGladys();
  const reader = fakeReader();
  resetBoiler(reader);
  await boiler.onPoll(fresh, normalizeConfig());
  assert.equal(reader.calls.length, 0);
});

test('switching on/off fires boiler_state_changed once', async () => {
  const fresh = createFakeGladys();
  await boiler.onPoll(fresh, config);
  setBoilerReader(fakeReader({ running: 0 }));
  await boiler.onPoll(fresh, config);
  await boiler.onPoll(fresh, config);
  assert.equal(fresh.fake.sceneEvents.length, 1);
  assert.equal(fresh.fake.sceneEvents[0].key, BOILER_STATE_CHANGED_TRIGGER);
  assert.equal(fresh.fake.sceneEvents[0].data.state, 'off');
  assert.equal(fresh.fake.sceneEvents[0].data.device, boiler.deviceExternalId(fresh));
});

test('losing the boiler fires boiler_unreachable once and flags the transport', async () => {
  const fresh = createFakeGladys();
  await boiler.onPoll(fresh, config);
  setBoilerReader(failingReader);
  await assert.rejects(boiler.onPoll(fresh, config), /ECONNREFUSED/);
  await assert.rejects(boiler.onPoll(fresh, config), /ECONNREFUSED/);
  const events = fresh.fake.sceneEvents.filter((e) => e.key === BOILER_UNREACHABLE_TRIGGER);
  assert.equal(events.length, 1);
  assert.equal(events[0].data.host, '192.168.1.50');
  assert.equal(fresh.fake.connectionStatus.connected, false);
  const [entry] = buildTransportEntries(fresh, config);
  assert.equal(entry.transport, DEVICE_TRANSPORTS.UNREACHABLE);
});

test('the transport is local while the boiler answers', async () => {
  await boiler.onPoll(createFakeGladys(), config);
  const [entry] = buildTransportEntries(gladys, config);
  assert.equal(entry.transport, DEVICE_TRANSPORTS.LOCAL);
});

test('test_connection answers in four languages, and needs a host', async () => {
  const message = await boiler.actions.test_connection(createFakeGladys(), { config });
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.match(message[lang], /65\.3/);
  }
  await assert.rejects(
    boiler.actions.test_connection(gladys, { config: normalizeConfig() }),
    /address/,
  );
});
