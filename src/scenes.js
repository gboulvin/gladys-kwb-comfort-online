// -----------------------------------------------------------------------------
// Scene actions: operations a scene author places in a scene. Declared in the
// manifest `scene_actions` and handled here by key (see index.js). Scene
// TRIGGERS are fired by the device itself, see src/devices/boiler.js.
// Throwing fails THIS action only; the declared outputs are scalars.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { boiler } from './devices/boiler.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the boiler now instead of waiting for the next poll, and hand the
  // fresh values to the following actions of the scene.
  async refresh_boiler(gladys, { config }) {
    logger.info('Scene action refresh_boiler');
    if (!config.host) {
      throw new Error('No boiler address is configured.');
    }
    const snapshot = await boiler.refresh(gladys, config);
    return {
      running: snapshot.running === 1,
      boiler_temperature: snapshot.flow_temperature,
    };
  },
};
