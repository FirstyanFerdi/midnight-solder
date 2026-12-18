import { describe, expect, it } from 'vitest';
import { getAllMiniGameDefinitions } from '../src/components/minigames/core/MiniGameRegistry';
import {
  auditAllModulesJuiceChecklist,
  FEEL_PRESETS_BY_MODULE,
  validateFeelPresetsRegistry,
} from '../src/data/feelPresets';

describe('Feel Lab Presets & Audit Juice 19 Modul', () => {
  it('seluruh 19 modul di MiniGameRegistry terdaftar lengkap di feelPresets dan lolos checklist audit', () => {
    const defs = getAllMiniGameDefinitions();
    expect(defs.length).toBe(19);

    const validation = validateFeelPresetsRegistry();
    expect(validation.valid).toBe(true);
    expect(validation.errors).toEqual([]);

    const checklist = auditAllModulesJuiceChecklist();
    expect(checklist).toHaveLength(19);

    for (const def of defs) {
      const preset = FEEL_PRESETS_BY_MODULE[def.id];
      expect(preset).toBeDefined();
      expect(preset.introDurationMs).toBeLessThan(250);
      expect(preset.sfxPair[0]).not.toBe(preset.sfxPair[1]);
      expect(preset.softFailCue.length).toBeGreaterThan(10);
    }
  });
});
