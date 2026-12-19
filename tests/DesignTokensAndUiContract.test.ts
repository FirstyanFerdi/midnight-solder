import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { UI_LAYOUT_BALANCE } from '../src/data/balance';
import { ID_STRINGS } from '../src/i18n/id';
import { AppShell } from '../src/ui/AppShell';
import {
  Badge,
  Button,
  Card,
  DialogBox,
  EmptyState,
  enqueueToastItem,
  ErrorState,
  KeyHint,
  ListItem,
  LoadingState,
  MAX_MODAL_STACK,
  MAX_TOAST_VISIBLE,
  Modal,
  Panel,
  ProgressBar,
  pushModalStack,
  Slider,
  Tab,
  Toast,
  Toggle,
  Tooltip,
} from '../src/ui/kit';
import { UiGalleryPage } from '../src/ui/UiGalleryPage';
import {
  DEFAULT_HUD_PINS,
  resolveHudPins,
  toggleHudPin,
} from '../src/ui/hudPins';
import { QUICK_JUMP_CATALOG, QuickJumpPalette } from '../src/ui/QuickJumpPalette';
import { ShortcutHelpModal } from '../src/ui/ShortcutHelpModal';
import { ToastQueueView } from '../src/ui/ToastQueueView';
import { pseudolocalizeText } from '../src/ui/pseudoloc';
import { DEFAULT_KEYBINDINGS } from '../src/data/balance';
import {
  ANIMATION_TOKENS,
  computeContrastRatio,
  computeStageViewportMetrics,
  FONT_SCALE_PX,
  getUiTokenCssVars,
  SPACING_PX,
  UI_COLORS,
  UI_DENSITY_PROFILES,
  UI_SEMANTIC_TOKENS,
  Z_LAYERS,
} from '../src/ui/tokens';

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

describe('Sistem Desain Token, AppShell & Kontrak UI (Fase 14)', () => {
  it('mematuhi larangan hex mentah, ukuran px Tailwind mentah, & z-index liar di src/ui/* selain tokens.ts', async () => {
    const fsMod = (await import(/* @vite-ignore */ `node:${'fs'}`)) as NodeFsLike;
    const pathMod = (await import(/* @vite-ignore */ `node:${'path'}`)) as NodePathLike;
    const nodeProc = (globalThis as unknown as { process: { cwd(): string } }).process;
    const root = nodeProc.cwd();
    const uiDir = pathMod.join(root, 'src', 'ui');
    const files = collectFilesRecursive(fsMod, pathMod, uiDir).filter(
      (f) => /\.(ts|tsx)$/.test(f) && !f.endsWith(`${pathMod.join('src', 'ui', 'tokens.ts')}`)
    );

    expect(files.length).toBeGreaterThanOrEqual(1);
    const hexViolations: string[] = [];
    const pxViolations: string[] = [];
    const zViolations: string[] = [];

    for (const file of files) {
      const content = fsMod.readFileSync(file, 'utf8');
      const rel = pathMod.relative(root, file);
      if (/#[0-9A-Fa-f]{3,8}\b/.test(content)) {
        hexViolations.push(rel);
      }
      if (/(?:w|h|p|m|px|py|gap|text|min-w|min-h|max-w|max-h)-\[\d+px\]/.test(content)) {
        pxViolations.push(rel);
      }
      if (/\bz-(?:\[\d+\]|40|50)\b/.test(content)) {
        zViolations.push(rel);
      }
    }

    expect(hexViolations).toEqual([]);
    expect(pxViolations).toEqual([]);
    expect(zViolations).toEqual([]);
  });

  it('memenuhi standar kontras WCAG >= 4.5:1 di seluruh pasangan semantik dan permukaan utama', () => {
    const primaryContrast = computeContrastRatio(UI_COLORS.paperCream, UI_COLORS.indigoRain);
    const secondaryContrast = computeContrastRatio(UI_COLORS.textSecondary, UI_COLORS.surfaceCard);
    const mutedContrast = computeContrastRatio(UI_COLORS.textMuted, UI_COLORS.surfaceCard);
    const amberOnDark = computeContrastRatio(UI_COLORS.amberGlow, UI_COLORS.indigoRain);
    const darkOnAmber = computeContrastRatio(UI_COLORS.indigoRain, UI_COLORS.amberGlow);
    const cyanOnDark = computeContrastRatio(UI_COLORS.crtCyan, UI_COLORS.surfaceCard);

    expect(primaryContrast).toBeGreaterThanOrEqual(4.5);
    expect(secondaryContrast).toBeGreaterThanOrEqual(4.5);
    expect(mutedContrast).toBeGreaterThanOrEqual(4.5);
    expect(amberOnDark).toBeGreaterThanOrEqual(4.5);
    expect(darkOnAmber).toBeGreaterThanOrEqual(4.5);
    expect(cyanOnDark).toBeGreaterThanOrEqual(4.5);

    for (const token of Object.values(UI_SEMANTIC_TOKENS)) {
      const ratio = computeContrastRatio(token.text, token.bg);
      expect(ratio, `Kontras semantik ${token.tone} terlalu rendah`).toBeGreaterThanOrEqual(4.5);
      expect(token.symbol.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('menjaga skala jarak 4/8 px, 6 tingkat tipografi >= 12/14 px, z-index terurut, & animasi terstandar', () => {
    expect(Object.values(SPACING_PX).every((n) => n % 4 === 0)).toBe(true);
    expect(FONT_SCALE_PX.hud).toBeGreaterThanOrEqual(UI_LAYOUT_BALANCE.minHudFontPx);
    expect(FONT_SCALE_PX.caption).toBeGreaterThanOrEqual(UI_LAYOUT_BALANCE.minBodyFontPx);
    expect(Object.keys(FONT_SCALE_PX)).toHaveLength(6);

    expect(Z_LAYERS.content).toBeLessThan(Z_LAYERS.hud);
    expect(Z_LAYERS.hud).toBeLessThan(Z_LAYERS.panel);
    expect(Z_LAYERS.panel).toBeLessThan(Z_LAYERS.overlay);
    expect(Z_LAYERS.overlay).toBeLessThan(Z_LAYERS.modalBase);
    expect(Z_LAYERS.modalBase).toBeLessThan(Z_LAYERS.modalTop);
    expect(Z_LAYERS.modalTop).toBeLessThan(Z_LAYERS.toast);
    expect(Z_LAYERS.toast).toBeLessThan(Z_LAYERS.system);

    expect(ANIMATION_TOKENS.microMs).toBeGreaterThanOrEqual(100);
    expect(ANIMATION_TOKENS.microMs).toBeLessThanOrEqual(150);
    expect(ANIMATION_TOKENS.panelMs).toBeGreaterThanOrEqual(200);
    expect(ANIMATION_TOKENS.panelMs).toBeLessThanOrEqual(250);

    for (const density of Object.values(UI_DENSITY_PROFILES)) {
      expect(density.minTargetPx).toBeGreaterThanOrEqual(UI_LAYOUT_BALANCE.minInteractivePx);
    }
  });

  it('AppShell dan metrik viewport menjaga rasio 16:9 aman dari 1280x720 hingga 2560x1080 pada 3 kepadatan', () => {
    const viewports: Array<[number, number, boolean]> = [
      [1280, 720, false],
      [1366, 768, false],
      [1536, 864, false],
      [1920, 1080, false],
      [2560, 1080, true],
    ];

    for (const [w, h, expectLetterbox] of viewports) {
      const m = computeStageViewportMetrics(w, h, 'STANDAR', 1);
      expect(m.stageWidth).toBeLessThanOrEqual(w);
      expect(m.stageHeight).toBeLessThanOrEqual(h);
      expect(m.integerPixelScale).toBeGreaterThanOrEqual(1);
      expect(m.isUltrawideLetterboxed).toBe(expectLetterbox);
      if (expectLetterbox) {
        expect(m.letterboxX).toBeGreaterThan(200);
        expect(Math.abs(m.stageWidth / m.stageHeight - 16 / 9)).toBeLessThan(0.05);
      }
    }

    const varsNyaman = getUiTokenCssVars({ uiDensity: 'NYAMAN', uiScale: 1.25, dialogScale: 1.5 });
    const varsRingkas = getUiTokenCssVars({ uiDensity: 'RINGKAS', uiScale: 0.9, dialogScale: 1 });
    expect((varsNyaman as Record<string, string>)['--ms-target-min']).toBe('40px');
    expect((varsRingkas as Record<string, string>)['--ms-target-min']).toBe('32px');

    const html = renderToStaticMarkup(
      React.createElement(
        AppShell,
        {
          screenId: 'NIGHT_SHIFT',
          hud: React.createElement('div', null, 'HUD-TEST'),
          sidePanel: React.createElement('div', null, 'SIDE-TEST'),
          bottomBar: React.createElement('div', null, 'BOTTOM-TEST'),
          toastLayer: React.createElement('div', null, 'TOAST-TEST'),
        },
        React.createElement('main', null, 'STAGE-CONTENT')
      )
    );
    expect(html).toContain('data-testid="ms-app-shell"');
    expect(html).toContain('data-testid="ms-stage-frame"');
    expect(html).toContain('ms-stage-16x9');
    expect(html).toContain('HUD-TEST');
    expect(html).toContain('SIDE-TEST');
    expect(html).toContain('BOTTOM-TEST');
    expect(html).toContain('TOAST-TEST');
  });

  it('cakupan kunci i18n uiShell & uiKit lengkap tanpa nilai kosong atau placeholder liar', () => {
    const requiredKeys = [
      ID_STRINGS.uiShell.densityLabel,
      ID_STRINGS.uiShell.densityOptions.NYAMAN,
      ID_STRINGS.uiShell.densityOptions.STANDAR,
      ID_STRINGS.uiShell.densityOptions.RINGKAS,
      ID_STRINGS.uiShell.uiScaleLabel,
      ID_STRINGS.uiShell.sidePanelTitle,
      ID_STRINGS.uiShell.trayStatusButton,
      ID_STRINGS.uiShell.hudPinTitle,
      ID_STRINGS.uiShell.quickJumpTrigger,
      ID_STRINGS.uiShell.shortcutHelpTitle,
      ID_STRINGS.uiKit.modalClose,
      ID_STRINGS.uiKit.emptyTitle,
      ID_STRINGS.uiKit.emptyHint,
      ID_STRINGS.uiKit.loadingLabel,
      ID_STRINGS.uiKit.errorTitle,
      ID_STRINGS.uiKit.retryButton,
      ...Object.values(ID_STRINGS.uiKit.statusSymbols),
    ];
    for (const val of requiredKeys) {
      expect(val.trim().length).toBeGreaterThan(2);
      expect(val).not.toMatch(/\{[a-z_]+\}/i);
    }
  });

  it('pustaka komponen src/ui/kit & Galeri UI (?ui=1) merender bersih dengan aksesibilitas, batas tumpukan, & antrean toast', () => {
    // 1. Batas tumpukan modal <= 2 & antrean toast <= 3
    expect(MAX_MODAL_STACK).toBe(2);
    expect(MAX_TOAST_VISIBLE).toBe(3);

    let stack: string[] = [];
    stack = pushModalStack(stack, 'm1');
    stack = pushModalStack(stack, 'm2');
    stack = pushModalStack(stack, 'm3');
    expect(stack).toEqual(['m2', 'm3']);

    let q = enqueueToastItem([], { id: 't1', message: 'Satu', tone: 'info' });
    q = enqueueToastItem(q, { id: 't2', message: 'Dua', tone: 'success' });
    q = enqueueToastItem(q, { id: 't3', message: 'Tiga', tone: 'warning' });
    q = enqueueToastItem(q, { id: 't4', message: 'Empat', tone: 'danger' });
    expect(q.map((i) => i.id)).toEqual(['t2', 't3', 't4']);

    // 2. Render seluruh 17 komponen kit + Galeri UI via React SSR
    const kitMarkup = renderToStaticMarkup(
      React.createElement(
        'div',
        null,
        React.createElement(Panel, { title: 'Panel Uji', subtitle: 'Sub', children: 'Isi' }),
        React.createElement(Button, { variant: 'primary', keyHint: 'B' }, 'Aksi'),
        React.createElement(Badge, { tone: 'success', children: 'Sukses' }),
        React.createElement(KeyHint, { keys: ['Esc'], label: 'Tutup' }),
        React.createElement(ProgressBar, { label: 'Progres', value: 50, max: 100, striped: true }),
        React.createElement(Tooltip, {
          content: 'Info tooltip',
          children: React.createElement('span', null, 'Target'),
        }),
        React.createElement(Toggle, { label: 'Zen', checked: true, onChange: () => {} }),
        React.createElement(Slider, { label: 'Skala', value: 1, min: 0.9, max: 1.5, onChange: () => {} }),
        React.createElement(Tab, {
          items: [{ id: 'a', label: 'Tab A', hasDot: true }, { id: 'b', label: 'Tab B' }],
          activeId: 'a',
          ariaLabel: 'Uji Tab',
          onSelect: () => {},
        }),
        React.createElement(ListItem, { title: 'Baris', subtitle: 'Detail', active: true, onClick: () => {} }),
        React.createElement(Card, { title: 'Kartu', subtitle: 'Sub', children: 'Konten' }),
        React.createElement(DialogBox, { speaker: 'Pak Hendra', role: 'Warga', text: 'Halo bengkel' }),
        React.createElement(Toast, { message: 'Notif uji', tone: 'warning' }),
        React.createElement(Modal, { isOpen: true, title: 'Modal Uji', onClose: () => {}, children: 'Isi modal' }),
        React.createElement(EmptyState, { actionLabel: 'Muat Ulang', onAction: () => {} }),
        React.createElement(ErrorState, { message: 'Galat uji', onRetry: () => {} }),
        React.createElement(LoadingState, null)
      )
    );
    expect(kitMarkup).toContain('role="switch"');
    expect(kitMarkup).toContain('role="progressbar"');
    expect(kitMarkup).toContain('role="tooltip"');
    expect(kitMarkup).toContain('role="tablist"');
    expect(kitMarkup).toContain('role="dialog"');
    expect(kitMarkup).toContain('role="alert"');
    expect(kitMarkup).toContain('data-stack-level="1"');
    expect(kitMarkup).toContain('ms-progress-pattern');

    const galleryHtml = renderToStaticMarkup(React.createElement(UiGalleryPage, { onExit: () => {} }));
    expect(galleryHtml).toContain('Galeri Komponen UI (?ui=1)');
    expect(galleryHtml).toContain('data-screen-id="UI_GALLERY"');
  });

  it('HUD Pins maks 6, TopBarHUD 3 zona, & MiniGameShell wajib trap fokus serta bebas mikro-teks <12px', async () => {
    expect(DEFAULT_HUD_PINS).toHaveLength(6);
    expect(resolveHudPins(['BOOK', 'BOOK', 'INVALID', 'SPEC'])).toEqual(['BOOK', 'SPEC']);
    let pins = [...DEFAULT_HUD_PINS];
    pins = toggleHudPin(pins, 'DECOR');
    expect(pins).toHaveLength(6);
    expect(pins).toContain('DECOR');
    pins = toggleHudPin(['BOOK'], 'BOOK');
    expect(pins).toEqual(['BOOK']);

    const fsMod = (await import(/* @vite-ignore */ `node:${'fs'}`)) as NodeFsLike;
    const pathMod = (await import(/* @vite-ignore */ `node:${'path'}`)) as NodePathLike;
    const nodeProc = (globalThis as unknown as { process: { cwd(): string } }).process;
    const root = nodeProc.cwd();

    const hudSrc = fsMod.readFileSync(
      pathMod.join(root, 'src', 'components', 'hud', 'TopBarHUD.tsx'),
      'utf8'
    );
    expect(hudSrc).toContain('hud-zone-info');
    expect(hudSrc).toContain('hud-zone-pins');
    expect(hudSrc).toContain('hud-zone-actions');
    expect(hudSrc).toContain('hud-status-tray');
    expect(hudSrc).not.toMatch(/text-\[(8|9|10|11)px\]/);

    const shellSrc = fsMod.readFileSync(
      pathMod.join(root, 'src', 'components', 'minigames', 'core', 'MiniGameShell.tsx'),
      'utf8'
    );
    expect(shellSrc).toContain('useModalFocusTrap(');
    expect(shellSrc).toContain('role="dialog"');
    expect(shellSrc).not.toMatch(/text-\[(8|9|10|11)px\]/);
  });

  it('QuickJumpPalette (Ctrl+K), ShortcutHelpModal (?), & ToastQueueView merender bersih dan LedgerModal bebas mikro-teks', async () => {
    expect(QUICK_JUMP_CATALOG.length).toBeGreaterThanOrEqual(20);
    const qHtml = renderToStaticMarkup(
      React.createElement(QuickJumpPalette, {
        isOpen: true,
        recentIds: ['BOOK:MEMORIES'],
        onClose: () => {},
        onSelect: () => {},
      })
    );
    expect(qHtml).toContain('Album Kenangan Polaroid');
    expect(qHtml).toContain('Baru dibuka');

    const sHtml = renderToStaticMarkup(
      React.createElement(ShortcutHelpModal, {
        isOpen: true,
        phase: 'NIGHT_SHIFT',
        keyBindings: DEFAULT_KEYBINDINGS,
        onClose: () => {},
      })
    );
    expect(sHtml).toContain('Shift Malam (21:00–03:00)');
    expect(sHtml).toContain('Ctrl');

    const tHtml = renderToStaticMarkup(
      React.createElement(ToastQueueView, {
        items: [
          { id: '1', message: 'A', tone: 'info' },
          { id: '2', message: 'B', tone: 'success' },
          { id: '3', message: 'C', tone: 'warning' },
          { id: '4', message: 'D', tone: 'danger' },
        ],
        onDismiss: () => {},
      })
    );
    expect(tHtml).not.toContain('>A<');
    expect(tHtml).toContain('D');

    const fsMod = (await import(/* @vite-ignore */ `node:${'fs'}`)) as NodeFsLike;
    const pathMod = (await import(/* @vite-ignore */ `node:${'path'}`)) as NodePathLike;
    const nodeProc = (globalThis as unknown as { process: { cwd(): string } }).process;
    const root = nodeProc.cwd();
    const ledgerSrc = fsMod.readFileSync(
      pathMod.join(root, 'src', 'components', 'shop', 'LedgerModal.tsx'),
      'utf8'
    );
    expect(ledgerSrc).not.toMatch(/text-\[(8|9|10|11)px\]/);
  });

  it('uji ketahanan pseudolokalisasi (+40% panjang teks) & penutup celah trap fokus ClosingRitualOverlay', async () => {
    const sample = 'Buku Teknisi & Target';
    const expanded = pseudolocalizeText(sample, 0.4);
    expect(expanded.length).toBeGreaterThanOrEqual(Math.ceil(sample.length * 1.4));

    const longTitle = pseudolocalizeText(ID_STRINGS.technicianBook.title);
    const longSubtitle = pseudolocalizeText(ID_STRINGS.technicianBook.subtitle);
    const longHint = pseudolocalizeText(ID_STRINGS.uiKit.emptyHint);

    const stressMarkup = renderToStaticMarkup(
      React.createElement(AppShell, {
        screenId: 'PSEUDO_STRESS',
        hud: React.createElement(
          Panel,
          { title: longTitle, subtitle: longSubtitle, children: longHint }
        ),
        bottomBar: React.createElement(KeyHint, {
          keys: ['Ctrl+K'],
          label: pseudolocalizeText(ID_STRINGS.uiShell.quickJumpTrigger),
        }),
        children: React.createElement(Card, {
          title: longTitle,
          subtitle: longSubtitle,
          badge: React.createElement(Badge, { tone: 'warning', children: pseudolocalizeText('Siap') }),
          children: React.createElement(DialogBox, {
            speaker: pseudolocalizeText('Pak Hendra'),
            role: pseudolocalizeText('Kolektor Radio Antik'),
            text: longHint,
            actions: React.createElement(Button, { variant: 'primary' }, pseudolocalizeText('Terima & Kerjakan')),
          }),
        }),
      })
    );
    expect(stressMarkup).toContain(longTitle);
    expect(stressMarkup).toContain(longHint);
    expect(stressMarkup).toContain('ms-stage-16x9');

    const fsMod = (await import(/* @vite-ignore */ `node:${'fs'}`)) as NodeFsLike;
    const pathMod = (await import(/* @vite-ignore */ `node:${'path'}`)) as NodePathLike;
    const nodeProc = (globalThis as unknown as { process: { cwd(): string } }).process;
    const root = nodeProc.cwd();
    const closingSrc = fsMod.readFileSync(
      pathMod.join(root, 'src', 'components', 'counter', 'ClosingRitualOverlay.tsx'),
      'utf8'
    );
    expect(closingSrc).toContain('useModalFocusTrap(');
    expect(closingSrc).toContain('role="dialog"');
  });
});
