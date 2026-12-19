import type { ReactNode } from 'react';
import { useGameStore } from '../store/useGameStore';
import { getUiTokenCssVars, Z_LAYERS } from './tokens';

export interface AppShellProps {
  /** Identitas layar aktif untuk pembacaan tata letak & uji visual */
  screenId: string;
  /** Bilah HUD atas 3-zona (ditampilkan pada fase operasional) */
  hud?: ReactNode;
  /** Panel samping kontekstual opsional di sisi kanan panggung */
  sidePanel?: ReactNode;
  /** Bilah bawah untuk dialog singkat / petunjuk tombol 1 baris */
  bottomBar?: ReactNode;
  /** Lapisan modal terpusat di atas panggung utama */
  modalLayer?: ReactNode;
  /** Lapisan notifikasi toast terpusat */
  toastLayer?: ReactNode;
  /** Keterangan audio visual opsional di bagian bawah */
  captionLayer?: ReactNode;
  /** Kelas CSS tambahan pada root wrapper (aksesibilitas/getar/tema) */
  rootClassName?: string;
  /** Apakah isi panggung menggunakan bingkai 16:9 terpusat aman ultrawide */
  constrainAspect16x9?: boolean;
  children?: ReactNode;
}

/**
 * Kerangka tata letak tunggal Midnight Solder:
 * - Mengelola token jarak, kepadatan (Nyaman/Standar/Ringkas), dan skala UI/teks
 * - Menjaga area adegan 16:9 dengan letterbox aman di layar ultrawide 2560x1080
 * - Memisahkan lapisan HUD, konten utama, panel samping, bilah bawah, modal, & toast
 */
export function AppShell({
  screenId,
  hud,
  sidePanel,
  bottomBar,
  modalLayer,
  toastLayer,
  captionLayer,
  rootClassName = '',
  constrainAspect16x9 = true,
  children,
}: AppShellProps) {
  const uiDensity = useGameStore((s) => s.settings.uiDensity ?? 'STANDAR');
  const uiScale = useGameStore((s) => s.settings.uiScale ?? 1);
  const dialogScale = useGameStore((s) => s.settings.dialogScale ?? 1);

  const tokenVars = getUiTokenCssVars({
    uiDensity,
    uiScale,
    dialogScale,
  });

  return (
    <div
      data-testid="ms-app-shell"
      data-screen-id={screenId}
      data-ui-density={uiDensity.toLowerCase()}
      style={tokenVars}
      className={`ms-shell-root ${rootClassName}`.trim()}
    >
      {hud && (
        <div className="ms-shell-hud" style={{ zIndex: Z_LAYERS.hud }}>
          {hud}
        </div>
      )}

      <div className="ms-shell-stage-outer">
        <div
          data-testid="ms-stage-frame"
          className={`ms-shell-stage-inner ${constrainAspect16x9 ? 'ms-stage-16x9' : ''}`.trim()}
          style={{ zIndex: Z_LAYERS.content }}
        >
          <div className="ms-shell-main-row">
            <div className="ms-shell-center">{children}</div>
            {sidePanel && (
              <aside
                aria-label="Panel Samping Kontekstual"
                className="ms-shell-side-panel"
                style={{ zIndex: Z_LAYERS.panel }}
              >
                {sidePanel}
              </aside>
            )}
          </div>

          {bottomBar && (
            <div className="ms-shell-bottom-bar" style={{ zIndex: Z_LAYERS.panel }}>
              {bottomBar}
            </div>
          )}
        </div>
      </div>

      {modalLayer && (
        <div className="ms-layer-fixed" style={{ zIndex: Z_LAYERS.modalBase }}>
          {modalLayer}
        </div>
      )}

      {toastLayer && (
        <div className="ms-layer-toast" style={{ zIndex: Z_LAYERS.toast }}>
          {toastLayer}
        </div>
      )}

      {captionLayer && (
        <div className="ms-layer-caption" style={{ zIndex: Z_LAYERS.toast }}>
          {captionLayer}
        </div>
      )}
    </div>
  );
}
