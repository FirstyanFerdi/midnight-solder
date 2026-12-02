import { describe, expect, it } from 'vitest';
import { getDeviceSprite } from '../src/art/sprites/deviceSprites';
import { ALL_WORKBENCH_MODULE_TYPES, DEVICE_MODULE_PROFILES } from '../src/data/deviceModules';
import { DEVICES } from '../src/data/devices';
import { MEMORY_FRAGMENTS, validateMemoriesRegistry } from '../src/data/memories';
import { selectVariedModulesForOrder } from '../src/engine/VarietyDirector';

describe('Expanded Devices, Sprites, Symptoms & Memories (v1.1)', () => {
  it('contains >= 30 devices with sprites, module profiles, symptoms, and valid 90 memories', () => {
    const deviceIds = Object.keys(DEVICES);
    expect(deviceIds.length).toBeGreaterThanOrEqual(30);
    expect(MEMORY_FRAGMENTS.length).toBeGreaterThanOrEqual(90);

    const memValidation = validateMemoriesRegistry();
    expect(memValidation.errors).toEqual([]);
    expect(memValidation.valid).toBe(true);

    const allowed = new Set(ALL_WORKBENCH_MODULE_TYPES);
    for (const id of deviceIds) {
      expect(DEVICE_MODULE_PROFILES[id]).toBeDefined();
      expect(DEVICES[id].symptomText.length).toBeGreaterThan(15);
      const sprite = getDeviceSprite(id);
      expect(sprite.frames.length).toBe(2);

      const varied = selectVariedModulesForOrder({
        deviceId: id,
        baseModules: DEVICES[id].modules,
        context: {
          seed: 7788,
          day: 12,
          orderNumber: 4,
          modulesSeen: ALL_WORKBENCH_MODULE_TYPES,
          allowedTypes: allowed,
        },
      });
      expect(varied.length).toBe(DEVICES[id].modules.length);
    }
  });
});
