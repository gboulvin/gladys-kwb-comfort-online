// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user in Gladys from the
// `config_schema` of the manifest (`gladys.getConfig()` / `onConfigUpdated`).
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the manifest `default` values.
export const DEFAULT_CONFIG = {
  host: '',
  port: 502, // Modbus TCP
  unit_id: 1,
  // Seconds between two reads. Gladys polls at most once a minute: slower
  // intervals are applied by skipping polls (see createPoller).
  poll_frequency: 300,
};

const toNumber = (value, fallback) => {
  const number = Number(value ?? fallback);
  return Number.isFinite(number) ? number : fallback;
};

/**
 * Merge the user config with the defaults and force the types (a form may
 * send numbers as strings).
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    host: String(raw.host ?? DEFAULT_CONFIG.host).trim(),
    port: toNumber(raw.port, DEFAULT_CONFIG.port),
    unit_id: toNumber(raw.unit_id, DEFAULT_CONFIG.unit_id),
    poll_frequency: toNumber(raw.poll_frequency, DEFAULT_CONFIG.poll_frequency),
  };
}
