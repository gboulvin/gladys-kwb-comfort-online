import { REGISTERS } from '../src/kwb.js';

// Raw register values of a running boiler (temperatures in tenths of a degree).
export const RAW = {
  running: 1,
  flow_temperature: 653,
  flue_gas_temperature: 1204,
  flame_temperature: 8500,
  boiler_power: 80,
  room_temperature: 215,
  hot_water_temperature: 548,
};

/** A fake Modbus reader answering from `overrides` on top of RAW. */
export function fakeReader(overrides = {}) {
  const raw = { ...RAW, ...overrides };
  const reader = async (options, addresses) => {
    reader.calls.push({ options, addresses });
    return Object.fromEntries(
      Object.entries(REGISTERS)
        .filter(([, { address }]) => addresses.includes(address))
        .map(([key, { address }]) => [address, raw[key]]),
    );
  };
  reader.calls = [];
  return reader;
}

export const failingReader = async () => {
  throw new Error('connect ECONNREFUSED');
};
