// -----------------------------------------------------------------------------
// Device type: KWB BOILER (read-only).
//
// One boiler per integration, read over Modbus TCP on the home network. The
// device is polled; each poll publishes the changed values and fires the scene
// triggers when the plant switches on/off or becomes unreachable.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
  DEVICE_TRANSPORTS,
} from '@gladysassistant/integration-sdk';
import { readSnapshot } from '../kwb.js';
import { readRegisters } from '../modbus.js';

const DEVICE_TYPE = 'boiler';
const logger = createLogger({ name: DEVICE_TYPE });

// The controller exposes no serial number: the id is fixed so that changing
// the IP address of the boiler never creates a second device.
const PLATFORM_DEVICE_ID = 'main';

export const BOILER_STATE_CHANGED_TRIGGER = 'boiler_state_changed';
export const BOILER_UNREACHABLE_TRIGGER = 'boiler_unreachable';

// A value unchanged for 30 minutes is re-sent so it stays recently dated.
const HEARTBEAT_MS = 30 * 60 * 1000;

const temperature = (key, name, min, max) => ({
  key,
  name,
  category: DEVICE_FEATURE_CATEGORIES.TEMPERATURE_SENSOR,
  type: DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
  unit: DEVICE_FEATURE_UNITS.CELSIUS,
  min,
  max,
});

// Every feature of the device; its `key` is also the key of the snapshot.
const FEATURES = [
  {
    key: 'running',
    name: 'Plant running',
    category: DEVICE_FEATURE_CATEGORIES.SWITCH,
    type: DEVICE_FEATURE_TYPES.SWITCH.BINARY,
    min: 0,
    max: 1,
  },
  temperature('flow_temperature', 'Boiler temperature', -30, 120),
  temperature('flue_gas_temperature', 'Flue gas temperature', -30, 400),
  temperature('flame_temperature', 'Flame temperature', -30, 1200),
  temperature('room_temperature', 'Room temperature (circuit 1)', -30, 60),
  temperature('hot_water_temperature', 'Hot water temperature', -30, 120),
  {
    key: 'boiler_power',
    name: 'Boiler power',
    category: DEVICE_FEATURE_CATEGORIES.UNKNOWN,
    type: DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
    unit: DEVICE_FEATURE_UNITS.PERCENT,
    min: 0,
    max: 100,
  },
];

// In-memory reflection of what the last read told us.
let reader = readRegisters;
let online = null; // null until the first read
let running = null;
let lastSnapshot = null;

/** Replace the Modbus reader (tests) and forget the learned state. */
export function resetBoiler(newReader = readRegisters) {
  reader = newReader;
  online = null;
  running = null;
  lastSnapshot = null;
}

/** Replace the Modbus reader (tests) but keep what the boiler last reported. */
export function setBoilerReader(newReader) {
  reader = newReader;
}

/** What the integration knows right now, for the widget and the scenes. */
export function boilerStatus() {
  return { online, running, snapshot: lastSnapshot };
}

/**
 * Read the boiler, publish the changed values and fire the triggers.
 * Resolves the snapshot; throws when the boiler cannot be read.
 */
async function refresh(gladys, config) {
  const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
  let snapshot;
  try {
    snapshot = await readSnapshot(config, reader);
  } catch (err) {
    const wasOnline = online;
    online = false;
    if (wasOnline !== false) {
      await gladys.setConnectionStatus(false, {
        en: 'The boiler cannot be reached, check its address in the configuration.',
        fr: 'La chaudière est injoignable, vérifiez son adresse dans la configuration.',
        de: 'Der Kessel ist nicht erreichbar, prüfen Sie die Adresse in der Konfiguration.',
        es: 'No se puede acceder a la caldera, revise su dirección en la configuración.',
      });
    }
    if (wasOnline === true) {
      await gladys.publishSceneEvent(BOILER_UNREACHABLE_TRIGGER, {
        device: ids.device,
        host: config.host,
      });
    }
    throw err;
  }

  if (online !== true) {
    await gladys.setConnectionStatus(true);
  }
  online = true;
  lastSnapshot = snapshot;

  await gladys.publishChangedStates(
    FEATURES.filter(({ key }) => snapshot[key] !== null).map(({ key }) => ({
      device_feature_external_id: ids.feature(key),
      state: snapshot[key],
    })),
    { heartbeat: HEARTBEAT_MS },
  );

  const isRunning = snapshot.running === 1;
  // The first read only learns the state: no event for it.
  if (running !== null && running !== isRunning) {
    await gladys.publishSceneEvent(BOILER_STATE_CHANGED_TRIGGER, {
      device: ids.device,
      state: isRunning ? 'on' : 'off',
    });
  }
  running = isRunning;
  logger.info(`Boiler read: ${isRunning ? 'running' : 'stopped'}`);
  return snapshot;
}

export const boiler = {
  key: DEVICE_TYPE,
  sceneTriggers: [BOILER_STATE_CHANGED_TRIGGER, BOILER_UNREACHABLE_TRIGGER],

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  buildDevice(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return {
      name: 'KWB boiler',
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: FEATURES.map(({ key, name, ...rest }) => ({
        name,
        external_id: ids.feature(key),
        ...rest,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      })),
    };
  },

  // The boiler is only reachable on the home network.
  transport() {
    return {
      transport: online === false ? DEVICE_TRANSPORTS.UNREACHABLE : DEVICE_TRANSPORTS.LOCAL,
    };
  },

  refresh,

  actions: {
    // Button of the Configuration screen: one read, to check host and port.
    async test_connection(gladys, { config }) {
      if (!config.host) {
        throw new Error('Fill in the boiler address first.');
      }
      const snapshot = await refresh(gladys, config);
      const value = snapshot.flow_temperature;
      return {
        en: `Boiler reached: ${value ?? '?'} °C, plant ${snapshot.running ? 'running' : 'stopped'}.`,
        fr: `Chaudière joignable : ${value ?? '?'} °C, installation ${snapshot.running ? 'en marche' : 'arrêtée'}.`,
        de: `Kessel erreichbar: ${value ?? '?'} °C, Anlage ${snapshot.running ? 'in Betrieb' : 'aus'}.`,
        es: `Caldera accesible: ${value ?? '?'} °C, instalación ${snapshot.running ? 'en marcha' : 'parada'}.`,
      };
    },
  },

  async onPoll(gladys, config) {
    if (!config.host) {
      logger.warn('No boiler address configured, nothing to poll');
      return;
    }
    await refresh(gladys, config);
  },
};
