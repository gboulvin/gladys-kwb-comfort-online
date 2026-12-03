import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildReadRequest, parseReadResponse, toSigned } from '../src/modbus.js';
import { readSnapshot } from '../src/kwb.js';
import { fakeReader, RAW } from './helpers.js';

test('buildReadRequest encodes a function 4 frame', () => {
  const frame = buildReadRequest({ transactionId: 1, unitId: 1, address: 2347, count: 1 });
  assert.equal(frame.toString('hex'), '0001000000060104092b0001');
});

test('parseReadResponse decodes registers and refuses exceptions', () => {
  const ok = Buffer.from('0001000000050104020121', 'hex');
  assert.deepEqual(parseReadResponse(ok, 1), [0x0121]);
  const exception = Buffer.from('000100000003018402', 'hex');
  assert.throws(() => parseReadResponse(exception, 1), /Modbus exception 2/);
  assert.throws(() => parseReadResponse(Buffer.from('0001', 'hex'), 1), /too short/);
});

test('toSigned reads negative temperatures', () => {
  assert.equal(toSigned(0xfffb), -5);
  assert.equal(toSigned(120), 120);
});

test('readSnapshot converts the raw registers', async () => {
  const reader = fakeReader({ flue_gas_temperature: 0xfff6 });
  const snapshot = await readSnapshot({ host: 'h', port: 502, unit_id: 1 }, reader);
  assert.equal(snapshot.running, 1);
  assert.equal(snapshot.flow_temperature, 65.3);
  assert.equal(snapshot.flue_gas_temperature, -1);
  assert.equal(snapshot.boiler_power, RAW.boiler_power);
  assert.deepEqual(reader.calls[0].options, { host: 'h', port: 502, unitId: 1 });
});

test('readSnapshot reports a disconnected sensor as null', async () => {
  const snapshot = await readSnapshot({}, fakeReader({ hot_water_temperature: 0x7fff }));
  assert.equal(snapshot.hot_water_temperature, null);
});
