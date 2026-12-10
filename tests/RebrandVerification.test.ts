import { afterEach, describe, expect, it, vi } from 'vitest';
import { ACHIEVEMENTS } from '../src/data/achievements';
import { GHOST_BALANCE, LEGACY_STORAGE_KEY, STORAGE_KEY } from '../src/data/balance';
import { STORY_DIALOGUES } from '../src/data/dialogue';
import { DEFAULT_MIXTAPE_PARAMS } from '../src/data/mixtapePresets';
import {
  formatDailyShiftShareCode,
  parseDailyShiftShareCode,
} from '../src/engine/DailyShiftEngine';
import { decodeGhost, encodeGhost } from '../src/engine/GhostEngine';
import { loadGhostVault } from '../src/engine/GhostStorage';
import { decodeMixtapeCode, encodeMixtapeCode } from '../src/engine/MixtapeEngine';
import {
  createInitialGameState,
  loadStateFromLocalStorage,
  migrateLegacySaveStorageIfNeeded,
  serializeSave,
} from '../src/engine/SaveManager';
import { ID_STRINGS } from '../src/i18n/id';

interface NodeFsLike {
  readdirSync(
    dir: string,
    opts: { withFileTypes: true }
  ): Array<{ name: string; isDirectory(): boolean }>;
  readFileSync(file: string, enc: 'utf8'): string;
}

interface NodePathLike {
  join(...parts: string[]): string;
  relative(from: string, to: string): string;
}

function collectFilesRecursive(fsMod: NodeFsLike, pathMod: NodePathLike, dir: string): string[] {
  const out: string[] = [];
  for (const entry of fsMod.readdirSync(dir, { withFileTypes: true })) {
    const full = pathMod.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectFilesRecursive(fsMod, pathMod, full));
    } else {
      out.push(full);
    }
  }
  return out;
}

describe('Rebrand Midnight Solder & Kompatibilitas Data Lama', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('ensures zero stray "Korslet Kenangan" string remains in package/html/src/active docs while preserving "K" and "korslet" humor', async () => {
    const fsMod = (await import(/* @vite-ignore */ `node:${'fs'}`)) as NodeFsLike;
    const pathMod = (await import(/* @vite-ignore */ `node:${'path'}`)) as NodePathLike;
    const nodeProc = (globalThis as unknown as { process: { cwd(): string } }).process;
    const root = nodeProc.cwd();

    const targets: string[] = [
      pathMod.join(root, 'index.html'),
      pathMod.join(root, 'package.json'),
      pathMod.join(root, 'README.md'),
      pathMod.join(root, 'SECURITY.md'),
      ...collectFilesRecursive(fsMod, pathMod, pathMod.join(root, 'src')),
      pathMod.join(root, 'docs', 'ACCESSIBILITY.md'),
      pathMod.join(root, 'docs', 'ART_GUIDE.md'),
      pathMod.join(root, 'docs', 'BALANCE_REPORT.md'),
      pathMod.join(root, 'docs', 'DESIGN_PRINCIPLES.md'),
    ];

    const offenders: string[] = [];
    for (const file of targets) {
      const content = fsMod.readFileSync(file, 'utf8');
      if (/korslet\s+kenangan/i.test(content)) {
        offenders.push(pathMod.relative(root, file));
      }
    }
    expect(offenders).toEqual([]);

    const pkg = JSON.parse(fsMod.readFileSync(pathMod.join(root, 'package.json'), 'utf8')) as {
      name: string;
    };
    expect(pkg.name).toBe('midnight-solder');
    expect(ID_STRINGS.app.title).toBe('Midnight Solder');
    expect(ID_STRINGS.app.tagline).toBe('Servis barang, benerin kenangan.');

    // Karakter "K" dan humor "korslet" tetap utuh
    expect(STORY_DIALOGUES.k_arc1_intro_1).toBeDefined();
    expect(ACHIEVEMENTS.some((a) => a.name.toLowerCase().includes('korslet'))).toBe(true);
  });

  it('migrates legacy storage key (save & ghost vault) once to Midnight Solder keys without deleting legacy copy', () => {
    const legacySave = createInitialGameState(555);
    legacySave.day = 9;
    legacySave.money = 1_450_000;
    const legacyGhostEncoded = encodeGhost({
      version: 1,
      seed: 1011,
      moduleType: 'SOLDERING',
      variant: 'CLASSIC',
      accuracy: 95,
      durationMs: 4200,
      flawless: true,
      recordedAtDay: 9,
      samples: [
        { dtMs: 0, x: 20, y: 30, event: 'DOWN' },
        { dtMs: 300, x: 40, y: 50, event: 'SNAP' },
      ],
    });
    const oldPrefixGhost = `KKG1:${legacyGhostEncoded.slice('MSG1:'.length)}`;

    const storeMem: Record<string, string> = {
      [LEGACY_STORAGE_KEY]: serializeSave(legacySave),
      [GHOST_BALANCE.legacyStorageKey]: JSON.stringify({
        version: 1,
        entries: {
          'SOLDERING::CLASSIC::1011::BEST': {
            key: 'SOLDERING::CLASSIC::1011::BEST',
            mode: 'BEST',
            encoded: oldPrefixGhost,
            updatedAt: 1700000000000,
          },
        },
      }),
    };

    vi.stubGlobal('localStorage', {
      getItem: (k: string) => storeMem[k] ?? null,
      setItem: (k: string, v: string) => {
        storeMem[k] = v;
      },
      removeItem: (k: string) => {
        delete storeMem[k];
      },
    });

    const didMigrate = migrateLegacySaveStorageIfNeeded();
    expect(didMigrate).toBe(true);
    expect(storeMem[STORAGE_KEY]).toBeDefined();
    // Salinan lama TIDAK dihapus (dipertahankan 1 versi)
    expect(storeMem[LEGACY_STORAGE_KEY]).toBeDefined();
    const loaded = loadStateFromLocalStorage();
    expect(loaded?.day).toBe(9);
    expect(loaded?.money).toBe(1_450_000);
    // Pemanggilan kedua tidak menimpa kunci baru bila sudah ada
    expect(migrateLegacySaveStorageIfNeeded()).toBe(false);

    // Migrasi Vault Hantu tanpa menghapus kunci lama
    const ghostVault = loadGhostVault();
    expect(ghostVault.corrupted).toBe(false);
    expect(storeMem[GHOST_BALANCE.storageKey]).toBeDefined();
    expect(storeMem[GHOST_BALANCE.legacyStorageKey]).toBeDefined();
    expect(ghostVault.vault.entries['SOLDERING::CLASSIC::1011::BEST']).toBeDefined();
  });

  it('round-trips both new Midnight Solder prefixes (MSTAPE-/MS-/MSG1:) and legacy prefixes (KKTAPE-/KK-/KKG1:)', () => {
    const tapeCode = encodeMixtapeCode(DEFAULT_MIXTAPE_PARAMS);
    expect(tapeCode.startsWith('MSTAPE-')).toBe(true);
    expect(decodeMixtapeCode(tapeCode).ok).toBe(true);
    expect(decodeMixtapeCode(`KKTAPE-${tapeCode.slice('MSTAPE-'.length)}`).ok).toBe(true);

    const shiftCode = formatDailyShiftShareCode('20261210', 48250);
    expect(shiftCode).toBe('MS-20261210-48250');
    expect(parseDailyShiftShareCode(shiftCode).ok).toBe(true);
    expect(parseDailyShiftShareCode('KK-20261210-48250')).toEqual({
      ok: true,
      prefix: 'KK',
      dateKey: '20261210',
      score: 48250,
    });

    const gCode = encodeGhost({
      version: 1,
      seed: 1011,
      moduleType: 'TUNER_DIAL',
      variant: 'CLASSIC',
      accuracy: 91,
      durationMs: 3000,
      flawless: false,
      recordedAtDay: 1,
      samples: [{ dtMs: 0, x: 10, y: 10, event: 'MOVE' }],
    });
    expect(gCode.startsWith('MSG1:')).toBe(true);
    expect(decodeGhost(gCode).ok).toBe(true);
    expect(decodeGhost(`KKG1:${gCode.slice('MSG1:'.length)}`).ok).toBe(true);
  });
});
