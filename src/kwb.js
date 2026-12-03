// -----------------------------------------------------------------------------
// KWB controller register map (Comfort 3 / Easyfire, Modbus TCP, input
// registers) and the conversion to values.
//
// The addresses are the ones documented by the Home Assistant community for
// the Easyfire; the scales (tenths of a degree) follow the controller's usual
// fixed-point format. Both live ONLY here: a boiler model that differs is a
// change of this table.
// -----------------------------------------------------------------------------

import { readRegisters, toSigned } from './modbus.js';

export const REGISTERS = {
  running: { address: 2300, kind: 'flag' },
  flow_temperature: { address: 2347, kind: 'temperature' },
  flue_gas_temperature: { address: 2346, kind: 'temperature' },
  flame_temperature: { address: 2350, kind: 'temperature' },
  boiler_power: { address: 2338, kind: 'percent' },
  room_temperature: { address: 2443, kind: 'temperature' },
  hot_water_temperature: { address: 2434, kind: 'temperature' },
};

// Raw value meaning "sensor not connected" on the KWB controllers.
const NO_SENSOR = 0x7fff;

function convert(kind, raw) {
  if (kind === 'flag') return raw !== 0 ? 1 : 0;
  if (kind === 'percent') return raw;
  if (raw === NO_SENSOR) return null;
  return toSigned(raw) / 10;
}

/**
 * Read every register once.
 * Resolves `{ running, flow_temperature, ... }`; a missing sensor is `null`.
 */
export async function readSnapshot(config, read = readRegisters) {
  const entries = Object.entries(REGISTERS);
  const raw = await read(
    { host: config.host, port: config.port, unitId: config.unit_id },
    entries.map(([, { address }]) => address),
  );
  return Object.fromEntries(
    entries.map(([key, { address, kind }]) => [key, convert(kind, raw[address])]),
  );
}
