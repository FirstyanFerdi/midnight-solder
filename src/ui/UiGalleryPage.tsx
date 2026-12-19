import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Layers, Sliders, Sparkles, Wrench } from 'lucide-react';
import { UI_LAYOUT_BALANCE } from '../data/balance';
import { ID_STRINGS } from '../i18n/id';
import type { UiDensityMode } from '../types/game';
import { AppShell } from './AppShell';
import {
  Badge,
  Button,
  Card,
  DialogBox,
  EmptyState,
  ErrorState,
  KeyHint,
  ListItem,
  LoadingState,
  Modal,
  Panel,
  ProgressBar,
  Slider,
  Tab,
  Toast,
  Toggle,
  Tooltip,
} from './kit';
import {
  computeContrastRatio,
  UI_COLORS,
  UI_DENSITY_PROFILES,
  UI_SEMANTIC_TOKENS,
  type SemanticTone,
} from './tokens';

interface UiGalleryPageProps {
  onExit: () => void;
}

const DEMO_TABS = [
  { id: 'ATOM', label: 'Tombol & Lencana', icon: <Sparkles className="w-4 h-4" aria-hidden="true" /> },
  { id: 'FORM', label: 'Kontrol & Daftar', icon: <Sliders className="w-4 h-4" aria-hidden="true" /> },
  { id: 'STATE', label: 'Status, Dialog & Modal', icon: <Layers className="w-4 h-4" aria-hidden="true" />, hasDot: true },
] as const;

export function UiGalleryPage({ onExit }: UiGalleryPageProps) {
  const [density, setDensity] = useState<UiDensityMode>('STANDAR');
  const [uiScale, setUiScale] = useState(1);
  const [activeTab, setActiveTab] = useState<'ATOM' | 'FORM' | 'STATE'>('ATOM');
  const [toggleVal, setToggleVal] = useState(true);
  const [sliderVal, setSliderVal] = useState(72);
  const [selectedRow, setSelectedRow] = useState(0);
  const [modalOneOpen, setModalOneOpen] = useState(false);
  const [modalTwoOpen, setModalTwoOpen] = useState(false);
  const [toastCount, setToastCount] = useState(2);

  const densityProfile = UI_DENSITY_PROFILES[density];

  const headerBar = (
    <header className="ms-panel flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <Wrench className="w-5 h-5 ms-text-amber shrink-0" aria-hidden="true" />
        <div>
          <h1 className="ms-text-title font-pixel-heading font-bold ms-text-amber">
            Galeri Komponen UI (?ui=1)
          </h1>
          <p className="ms-text-caption ms-text-secondary">
            Pratinjau visual seluruh token desain, kepadatan, kontras WCAG, &amp; pustaka kit Midnight Solder
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="info">Kepadatan: {ID_STRINGS.uiShell.densityOptions[density]}</Badge>
        <Badge tone="success">Target Min: {densityProfile.minTargetPx}px</Badge>
        <Button
          variant="primary"
          onClick={onExit}
          leftIcon={<ArrowLeft className="w-4 h-4" aria-hidden="true" />}
        >
          Kembali ke Game
        </Button>
      </div>
    </header>
  );

  return (
    <div data-ui-density={density.toLowerCase()} style={{ ['--ms-ui-scale' as string]: String(uiScale) }}>
      <AppShell
        screenId="UI_GALLERY"
        hud={headerBar}
        bottomBar={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <KeyHint keys={['Tab']} label="Pindah fokus" />
            <KeyHint keys={['←', '→']} label="Navigasi Tab" />
            <KeyHint keys={['Esc']} label="Tutup modal berlapis" />
            <KeyHint keys={['Ctrl+K']} label="Lompat cepat Buku Teknisi" />
          </div>
        }
        modalLayer={
          <>
            <Modal
              isOpen={modalOneOpen}
              title="Contoh Modal Lapisan 1"
              subtitle="Fokus keyboard terkunci dan Esc menutup lapisan teratas lebih dulu"
              stackLevel={1}
              onClose={() => {
                setModalTwoOpen(false);
                setModalOneOpen(false);
              }}
              footer={
                <>
                  <Button variant="secondary" onClick={() => setModalTwoOpen(true)}>
                    Buka Modal Lapisan 2
                  </Button>
                  <Button variant="primary" onClick={() => setModalOneOpen(false)}>
                    Selesai
                  </Button>
                </>
              }
            >
              <p className="ms-text-body ms-text-cream">
                Modal di dalam AppShell dibatasi paling banyak dua tingkat tumpukan agar layar
                tetap rapi pada resolusi 1280x720 hingga 2560x1080 ultrawide.
              </p>
            </Modal>

            <Modal
              isOpen={modalTwoOpen}
              title="Contoh Modal Lapisan 2"
              subtitle="Lapisan maksimum (MAX_MODAL_STACK = 2)"
              size="md"
              stackLevel={2}
              onClose={() => setModalTwoOpen(false)}
              footer={
                <Button variant="primary" onClick={() => setModalTwoOpen(false)}>
                  Tutup Lapisan 2
                </Button>
              }
            >
              <EmptyState
                title="Tumpukan Lapisan 2 Rapi"
                hint="Menekan Esc menutup modal ini lebih dulu sebelum kembali ke modal induk."
              />
            </Modal>
          </>
        }
      >
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
          <Panel
            variant="elevated"
            title="Kontrol Langsung Kepadatan &amp; Skala"
            subtitle={`Kepadatan ${ID_STRINGS.uiShell.densityOptions[density]} · Skala ${Math.round(uiScale * 100)}%`}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
              <div className="flex flex-wrap gap-2">
                {(['NYAMAN', 'STANDAR', 'RINGKAS'] as UiDensityMode[]).map((mode) => (
                  <Button
                    key={mode}
                    variant={density === mode ? 'primary' : 'ghost'}
                    onClick={() => setDensity(mode)}
                  >
                    {ID_STRINGS.uiShell.densityOptions[mode]} ({UI_DENSITY_PROFILES[mode].minTargetPx}px)
                  </Button>
                ))}
              </div>
              <Slider
                label={ID_STRINGS.uiShell.uiScaleLabel}
                value={uiScale}
                min={UI_LAYOUT_BALANCE.minUiScale}
                max={UI_LAYOUT_BALANCE.maxUiScale}
                step={0.05}
                valueDisplay={`${Math.round(uiScale * 100)}%`}
                onChange={setUiScale}
              />
            </div>
          </Panel>

          <Tab
            items={[...DEMO_TABS]}
            activeId={activeTab}
            ariaLabel="Kategori Galeri UI"
            onSelect={setActiveTab}
          />

          {activeTab === 'ATOM' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Panel title="Varian Tombol" subtitle="Semua target sentuh >= 32 px sesuai aturan desain">
                <div className="flex flex-wrap gap-2">
                  <Button variant="primary">Primer</Button>
                  <Button variant="secondary" keyHint="B">Sekunder</Button>
                  <Button variant="danger">Bahaya</Button>
                  <Button variant="ghost">Netral</Button>
                  <Button variant="icon" aria-label="Ikon alat">
                    <Wrench className="w-4 h-4" aria-hidden="true" />
                  </Button>
                  <Button variant="primary" loading>Memuat</Button>
                  <Button variant="secondary" disabled>Nonaktif</Button>
                </div>
                <div className="mt-3">
                  <Tooltip content="Muncul saat hover maupun fokus keyboard Tab tanpa menutupi kontrol.">
                    <Button variant="ghost">Arahkan atau Fokus untuk Tooltip</Button>
                  </Tooltip>
                </div>
              </Panel>

              <Panel title="Lencana Semantik &amp; Kontras WCAG AA" subtitle="Seluruh pasangan >= 4.5:1 dengan simbol non-warna">
                <div className="flex flex-wrap gap-2 mb-3">
                  {(Object.keys(UI_SEMANTIC_TOKENS) as SemanticTone[]).map((tone) => {
                    const tok = UI_SEMANTIC_TOKENS[tone];
                    const ratio = computeContrastRatio(tok.text, tok.bg);
                    return (
                      <Badge key={tone} tone={tone}>
                        {tok.labelKey.toUpperCase()} ({ratio}:1)
                      </Badge>
                    );
                  })}
                </div>
                <p className="ms-text-caption ms-text-secondary">
                  Teks utama Cream di atas Indigo: {computeContrastRatio(UI_COLORS.paperCream, UI_COLORS.indigoRain)}:1 ·
                  Teks Amber di atas Indigo: {computeContrastRatio(UI_COLORS.amberGlow, UI_COLORS.indigoRain)}:1
                </p>
              </Panel>
            </div>
          )}

          {activeTab === 'FORM' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Panel title="Toggle, Slider &amp; ProgressBar">
                <div className="space-y-4">
                  <Toggle
                    label="Mode Santai (Zen)"
                    description="Menghentikan jam di Meja Kerja dan meniadakan penalti kesabaran."
                    checked={toggleVal}
                    onChange={setToggleVal}
                  />
                  <Slider
                    label="Kualitas Target Kalibrasi"
                    value={sliderVal}
                    min={0}
                    max={100}
                    step={5}
                    valueDisplay={`${sliderVal}%`}
                    onChange={setSliderVal}
                  />
                  <ProgressBar
                    label="Kemilau Restorasi Pusaka"
                    value={sliderVal}
                    max={100}
                    tone={sliderVal >= 80 ? 'success' : sliderVal >= 50 ? 'warning' : 'danger'}
                    striped
                  />
                </div>
              </Panel>

              <Panel title="ListItem &amp; Card">
                <div className="space-y-2 mb-3">
                  {['Solder Digital Presisi', 'Kapasitor 470uF Grade A'].map((item, idx) => (
                    <ListItem
                      key={item}
                      title={item}
                      subtitle={idx === 0 ? 'Membuka zona emas +30%' : 'Tersedia di laci komponen'}
                      active={selectedRow === idx}
                      leading={<CheckCircle2 className="w-4 h-4 ms-text-cyan" aria-hidden="true" />}
                      trailing={<Badge tone={idx === 0 ? 'success' : 'info'}>Siap</Badge>}
                      onClick={() => setSelectedRow(idx)}
                    />
                  ))}
                </div>
                <Card
                  title="Contoh Kartu Perangkat"
                  subtitle="Radio Tabung 1962 · Kelas 3"
                  badge={<Badge tone="warning">Perlu Kalibrasi</Badge>}
                  footer={<span className="ms-text-caption ms-text-secondary">Tip: cek solderan dingin lebih dulu.</span>}
                >
                  Suara mendengung berat setelah menyala dua menit.
                </Card>
              </Panel>
            </div>
          )}

          {activeTab === 'STATE' && (
            <div className="space-y-4">
              <DialogBox
                speaker="Pak Hendra"
                role="Kolektor Radio"
                text="Kalau tombolnya enak disentuh dan tulisannya jelas di jam dua pagi, mata tua saya juga betah."
                actions={
                  <>
                    <Button variant="primary" onClick={() => setModalOneOpen(true)}>
                      Uji Modal Berlapis
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => setToastCount((c) => Math.max(1, (c + 1) % 4 || 1))}
                    >
                      Tampilkan Toast ({toastCount}/3)
                    </Button>
                  </>
                }
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <EmptyState />
                <LoadingState label="Menyiapkan meja bengkel..." />
                <ErrorState
                  message="Kabel koneksi pratinjau sempat kendor, tetapi data aman."
                  onRetry={() => setToastCount(1)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {Array.from({ length: toastCount }).map((_, idx) => (
                  <Toast
                    key={idx}
                    tone={idx === 0 ? 'success' : idx === 1 ? 'warning' : 'info'}
                    message={`Notifikasi antrean #${idx + 1}: hover/fokus menjeda timer otomatis.`}
                    onDismiss={() => setToastCount((c) => Math.max(0, c - 1))}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </AppShell>
    </div>
  );
}
