// -----------------------------------------------------------------------------
// Dashboard widgets: declarative content rendered by the Gladys core. Each
// entry is keyed by the manifest widget `key` (see index.js).
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { boiler, boilerStatus } from './devices/boiler.js';

const logger = createLogger({ name: 'widgets' });

export const BOILER_STATUS_WIDGET = 'boiler_status';
const REFRESH_ACTION = 'refresh';

const STATES = {
  running: {
    value: { en: 'Running', fr: 'En marche', de: 'In Betrieb', es: 'En marcha' },
    color: WIDGET_COLORS.SUCCESS,
  },
  stopped: {
    value: { en: 'Stopped', fr: 'Arrêtée', de: 'Aus', es: 'Parada' },
    color: WIDGET_COLORS.NEUTRAL,
  },
  unreachable: {
    value: { en: 'Unreachable', fr: 'Injoignable', de: 'Nicht erreichbar', es: 'Inaccesible' },
    color: WIDGET_COLORS.DANGER,
  },
  unknown: {
    value: { en: 'Unknown', fr: 'Inconnu', de: 'Unbekannt', es: 'Desconocido' },
    color: WIDGET_COLORS.NEUTRAL,
  },
};

function currentState() {
  const { online, running } = boilerStatus();
  if (online === false) return STATES.unreachable;
  if (online === null) return STATES.unknown;
  return running ? STATES.running : STATES.stopped;
}

// A live tile references a feature by external_id, read from the discovery
// payload itself so the widget and the device never disagree.
function tile(gladys, config, key, label, icon) {
  const device = boiler.buildDevice(gladys, config);
  const feature = device.features.find((f) => f.external_id.endsWith(`:${key}`));
  return { type: 'value', label, icon, device_feature: feature.external_id };
}

export const WIDGETS = {
  [BOILER_STATUS_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${BOILER_STATUS_WIDGET}`);
      const { value, color } = currentState();
      return {
        ttl_seconds: 300,
        components: [
          tile(
            gladys,
            config,
            'flow_temperature',
            { en: 'Boiler', fr: 'Chaudière', de: 'Kessel', es: 'Caldera' },
            'thermometer',
          ),
          tile(
            gladys,
            config,
            'hot_water_temperature',
            { en: 'Hot water', fr: 'Eau chaude', de: 'Warmwasser', es: 'Agua caliente' },
            'droplet',
          ),
          tile(
            gladys,
            config,
            'boiler_power',
            { en: 'Power', fr: 'Puissance', de: 'Leistung', es: 'Potencia' },
            'zap',
          ),
          {
            type: 'status',
            items: [
              {
                label: { en: 'Plant', fr: 'Installation', de: 'Anlage', es: 'Instalación' },
                icon: 'flame',
                value,
                color,
              },
            ],
          },
          {
            type: 'button',
            label: { en: 'Refresh', fr: 'Rafraîchir', de: 'Aktualisieren', es: 'Actualizar' },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: REFRESH_ACTION, params: {} },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${BOILER_STATUS_WIDGET}.${actionKey}`);
      if (actionKey !== REFRESH_ACTION) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      await boiler.refresh(gladys, config);
      return {
        en: 'Boiler values refreshed.',
        fr: 'Valeurs de la chaudière rafraîchies.',
        de: 'Kesselwerte aktualisiert.',
        es: 'Valores de la caldera actualizados.',
      };
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
