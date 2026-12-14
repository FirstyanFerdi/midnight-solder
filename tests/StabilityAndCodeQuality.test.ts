import { describe, expect, it } from 'vitest';
import { REGISTERED_MINI_GAME_TYPES } from '../src/data/balance';
import {
  getAllMiniGameDefinitions,
  getMiniGameDefinition,
} from '../src/components/minigames/core/MiniGameRegistry';
import { createSeededRng } from '../src/utils/rng';

interface NodeFsLike {
  existsSync(file: string): boolean;
  readdirSync(
    dir: string,
    opts: { withFileTypes: true }
  ): Array<{ name: string; isDirectory(): boolean }>;
  readFileSync(file: string, enc: 'utf8'): string;
}

interface NodePathLike {
  join(...parts: string[]): string;
}

function collectTsFiles(fsMod: NodeFsLike, pathMod: NodePathLike, dir: string): string[] {
  const results: string[] = [];
  for (const entry of fsMod.readdirSync(dir, { withFileTypes: true })) {
    const full = pathMod.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTsFiles(fsMod, pathMod, full));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

describe('Stabilitas Kode & Kontrak MiniGameRegistry Tanpa any', () => {
  it('mendaftarkan seluruh 17 modul mini-game dengan metadata dan generator deterministik', () => {
    const all = getAllMiniGameDefinitions();
    expect(all.length).toBe(REGISTERED_MINI_GAME_TYPES.length);

    for (const moduleType of REGISTERED_MINI_GAME_TYPES) {
      const def = getMiniGameDefinition(moduleType);
      expect(def, `Modul ${moduleType} wajib terdaftar`).toBeDefined();
      if (!def) continue;

      expect(def.variants.length).toBeGreaterThanOrEqual(1);
      expect(typeof def.generate).toBe('function');
      expect(typeof def.computeAccuracy).toBe('function');
      expect(def.Component).toBeDefined();

      const spec = {
        type: def.id,
        variant: def.variants[0]?.id ?? 'CLASSIC',
        difficulty: def.difficultyRange[0],
        seed: 77123,
      };
      const first = def.generate(spec, createSeededRng(spec.seed));
      const second = def.generate(spec, createSeededRng(spec.seed));
      expect(first).toEqual(second);
    }
  });

  it('bebas dari file mati JournalModal dan bebas komentar suppress @typescript-eslint/no-explicit-any di src/', async () => {
    const fsMod = (await import(/* @vite-ignore */ `node:${'fs'}`)) as NodeFsLike;
    const pathMod = (await import(/* @vite-ignore */ `node:${'path'}`)) as NodePathLike;
    const nodeProc = (globalThis as unknown as { process: { cwd(): string } }).process;
    const root = nodeProc.cwd();

    const deadPath = pathMod.join(root, 'src', 'components', 'shop', 'JournalModal.tsx');
    expect(fsMod.existsSync(deadPath)).toBe(false);

    const srcFiles = collectTsFiles(fsMod, pathMod, pathMod.join(root, 'src'));
    for (const filePath of srcFiles) {
      const text = fsMod.readFileSync(filePath, 'utf8');
      expect(text, `Tidak boleh ada referensi JournalModal di ${filePath}`).not.toContain(
        'JournalModal'
      );
      expect(text, `Tidak boleh ada no-explicit-any di ${filePath}`).not.toContain(
        'no-explicit-any'
      );
    }

    const appText = fsMod.readFileSync(pathMod.join(root, 'src', 'App.tsx'), 'utf8');
    for (const boundaryName of [
      'FEEL_LAB',
      'ASSET_GALLERY',
      'MODAL_SETTINGS',
      'MODAL_TECHNICIAN_BOOK',
      'MODAL_TAPE_DECK',
      'MODAL_SAFE_MODE',
    ]) {
      expect(appText, `ViewErrorBoundary ${boundaryName} wajib ada di App.tsx`).toContain(
        `viewName="${boundaryName}"`
      );
    }
    expect(appText).toContain('skip-animations');
    expect(appText).toContain('HTMLSelectElement');
    expect(appText).toContain("querySelector('[role=\"dialog\"]')");

    const cssText = fsMod.readFileSync(pathMod.join(root, 'src', 'index.css'), 'utf8');
    expect(cssText).toContain('.skip-animations');
    expect(cssText).toContain(':focus-visible');

    const audioCtrlText = fsMod.readFileSync(
      pathMod.join(root, 'src', 'components', 'hud', 'AudioControls.tsx'),
      'utf8'
    );
    expect(audioCtrlText.match(/Pintasan Veteran:/g)?.length).toBe(1);

    const probeText = fsMod.readFileSync(
      pathMod.join(root, 'src', 'components', 'minigames', 'ProbeHuntGame.tsx'),
      'utf8'
    );
    expect(probeText).toContain('setModuleAudioDuck');
  });
});
