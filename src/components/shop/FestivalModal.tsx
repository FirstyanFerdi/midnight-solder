import {
  Camera,
  CheckCircle2,
  Compass,
  Disc,
  Flame,
  Hammer,
  Heart,
  Search,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { FESTIVAL_BALANCE } from '../../data/balance';
import { FESTIVALS_BY_ID, FESTIVALS_CATALOG } from '../../data/festivals';
import { MEMORIES_BY_ID } from '../../data/memories';
import { SHOP_THEMES_BY_ID } from '../../data/themes';
import {
  isMainStoryArcDay,
  pickFestivalByCycle,
} from '../../engine/FestivalEngine';
import { useGameStore } from '../../store/useGameStore';
import { FestivalId } from '../../types/game';
import {
  Badge,
  Button,
  KeyHint,
  Modal,
  Panel,
  ProgressBar,
  Tab,
  type TabItem,
} from '../../ui/kit';

export interface FestivalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type FestivalTabId = 'BERLANGSUNG' | 'KATALOG' | 'KENANGAN';

function TuguLandmarkPreview({ stage }: { stage: number }) {
  return (
    <svg
      viewBox="0 0 120 72"
      className="w-full max-w-44 h-auto rounded ms-9slice-panel ms-9slice-inset"
      aria-label={`Ilustrasi Tugu Lampu Gang Tahap ${stage} dari ${FESTIVAL_BALANCE.landmarkMaxStage}`}
    >
      <rect x="6" y="56" width="108" height="10" fill="var(--ms-surface-inset)" />
      <rect x="44" y="50" width="32" height="8" fill="var(--ms-border)" fillOpacity="0.6" />
      <rect x="52" y="42" width="16" height="9" fill="var(--ms-text-muted)" fillOpacity="0.7" />
      {stage >= 1 && (
        <rect x="57" y="20" width="6" height="24" fill="var(--ms-text-secondary)" />
      )}
      {stage >= 2 && (
        <g>
          <rect x="47" y="13" width="26" height="5" fill="var(--ms-accent-amber)" fillOpacity="0.55" />
          <rect x="50" y="18" width="20" height="4" fill="var(--ms-accent-cyan)" fillOpacity="0.4" />
        </g>
      )}
      {stage >= 3 && (
        <circle cx="60" cy="20" r="6" fill="var(--ms-accent-amber)" fillOpacity="0.88" />
      )}
      {stage >= 4 && (
        <g>
          <circle cx="48" cy="28" r="3" fill="var(--ms-accent-cyan)" />
          <rect x="68" y="26" width="9" height="6" fill="var(--ms-accent-coral)" />
        </g>
      )}
      {stage >= 5 && (
        <g>
          <rect x="51" y="34" width="18" height="4" fill="var(--ms-accent-amber)" />
          <line
            x1="14"
            y1="14"
            x2="50"
            y2="20"
            stroke="var(--ms-accent-cyan)"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
        </g>
      )}
      {stage >= 6 && (
        <circle cx="60" cy="9" r="5" fill="var(--ms-accent-cyan)" fillOpacity="0.95" />
      )}
    </svg>
  );
}

export function FestivalModal({ isOpen, onClose }: FestivalModalProps) {
  const day = useGameStore((s) => s.day);
  const endlessMode = useGameStore((s) => s.endlessMode);
  const showAllFeatures = useGameStore((s) => s.settings.showAllFeatures);
  const shopTheme = useGameStore((s) => s.shopTheme);
  const festivalState = useGameStore((s) => s.festivalState);
  const memoriesUnlocked = useGameStore((s) => s.memoriesUnlocked);
  const startFestivalAction = useGameStore((s) => s.startFestivalAction);
  const completeFestivalActivityAction = useGameStore((s) => s.completeFestivalActivityAction);
  const concludeActiveFestivalAction = useGameStore((s) => s.concludeActiveFestivalAction);

  const [tab, setTab] = useState<FestivalTabId>('BERLANGSUNG');
  const [actedCustomerNums, setActedCustomerNums] = useState<number[]>([]);

  const activeSpec = festivalState.activeFestivalId
    ? FESTIVALS_BY_ID[festivalState.activeFestivalId]
    : null;
  const nextAutoSpec = pickFestivalByCycle(festivalState.cycleIndex);

  const allFestivalMemoryIds = useMemo(
    () => FESTIVALS_CATALOG.flatMap((f) => [...f.rewardMemoryIds]),
    []
  );
  const unlockedFestMemCount = allFestivalMemoryIds.filter((id) =>
    memoriesUnlocked.includes(id)
  ).length;

  const canLaunchManualFestival =
    !activeSpec &&
    (!isMainStoryArcDay(day, endlessMode) || Boolean(showAllFeatures) || day > 14);

  if (!isOpen) return null;

  const tabs: TabItem<FestivalTabId>[] = [
    {
      id: 'BERLANGSUNG',
      label: activeSpec ? `Aktif: ${activeSpec.name}` : 'Papan Proyek Gang',
      icon: <Flame className="w-4 h-4" aria-hidden="true" />,
      badgeText: activeSpec ? `${festivalState.communityBoardProgress}%` : undefined,
    },
    {
      id: 'KATALOG',
      label: '6 Festival & Tugu',
      icon: <Sparkles className="w-4 h-4" aria-hidden="true" />,
      badgeText: `${festivalState.completedFestivalIds.length}/6`,
    },
    {
      id: 'KENANGAN',
      label: 'Kenangan Festival',
      icon: <Camera className="w-4 h-4" aria-hidden="true" />,
      badgeText: `${unlockedFestMemCount}/${allFestivalMemoryIds.length}`,
    },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      stackLevel={1}
      title="Festival Gang & Papan Gotong Royong"
      subtitle="Acara komunal 2 malam tiap siklus tanpa rasa bersalah · Ikut Sebisanya tetap menyalakan Tugu Lampu Gang"
      headerBadge={
        <Badge tone={activeSpec ? 'success' : 'info'}>
          Tugu Tahap {festivalState.landmarkStage}/{FESTIVAL_BALANCE.landmarkMaxStage}
        </Badge>
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <div className="flex flex-wrap items-center gap-3">
            <KeyHint keys={['Tab']} label="Pindah Elemen" />
            <KeyHint keys={['ESC']} label="Tutup" />
          </div>
          <Button variant="secondary" onClick={onClose}>
            Tutup Festival
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Ringkasan Tugu Lampu Gang */}
        <Panel variant="inset" className="p-3.5">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <TuguLandmarkPreview stage={festivalState.landmarkStage} />
            <div className="flex-1 min-w-0 space-y-1.5 w-full">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="ms-text-heading ms-text-amber">
                  Tugu Lampu Gang Selatan ({festivalState.landmarkStage}/
                  {FESTIVAL_BALANCE.landmarkMaxStage})
                </h3>
                <Badge tone="warning" showSymbol={false}>
                  {festivalState.festivalsHeldCount}× Dirayakan
                </Badge>
              </div>
              <p className="ms-text-body ms-text-cream">
                Terlihat langsung di balik jendela konter. Setiap perayaan selalu menambah satu
                tingkat cahaya Tugu — baik gotong royong penuh maupun{' '}
                <strong className="ms-text-cyan">Ikut Sebisanya</strong>.
              </p>
              <ProgressBar
                label="Pembangunan Tugu Permanen"
                value={festivalState.landmarkStage}
                max={FESTIVAL_BALANCE.landmarkMaxStage}
                tone="warning"
                striped={true}
              />
            </div>
          </div>
        </Panel>

        <Tab
          items={tabs}
          activeId={tab}
          ariaLabel="Bagian Festival Gang"
          onSelect={setTab}
        />

        {/* TAB 1: BERLANGSUNG */}
        {tab === 'BERLANGSUNG' && activeSpec && (
          <div className="space-y-4">
            <Panel variant="card" className="p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <p className="ms-text-caption font-mono ms-text-cyan font-bold">
                    Sedang Berlangsung (Mulai Hari {festivalState.activeFestivalStartDay} · Tema
                    Saran: {SHOP_THEMES_BY_ID[activeSpec.suggestedThemeId]?.name})
                  </p>
                  <h3 className="ms-text-title ms-text-amber">{activeSpec.name}</h3>
                  <p className="ms-text-body ms-text-cream">{activeSpec.description}</p>
                </div>
                <Badge tone="success">
                  {shopTheme === activeSpec.suggestedThemeId
                    ? 'Tema Selaras'
                    : 'Ikut Sebisanya Aktif'}
                </Badge>
              </div>

              <ProgressBar
                label="Papan Gotong Royong (Sukarela — 0% tetap merayakan!)"
                value={festivalState.communityBoardProgress}
                max={festivalState.communityBoardTarget}
                tone="success"
                striped={true}
              />

              {/* 3 Aktivitas Festival */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                {activeSpec.activities.map((act) => {
                  const done = festivalState.activitiesCompleted.includes(act.id);
                  return (
                    <Panel key={act.id} variant="inset" className="p-3 flex flex-col justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="ms-text-body font-bold ms-text-cream">{act.title}</span>
                          {done && <CheckCircle2 className="w-4 h-4 ms-text-cyan shrink-0" aria-hidden="true" />}
                        </div>
                        <p className="ms-text-caption ms-text-secondary">{act.description}</p>
                      </div>
                      <div className="space-y-1.5">
                        <p className="ms-text-caption font-mono ms-text-amber">{act.rewardNote}</p>
                        <Button
                          variant={done ? 'ghost' : 'primary'}
                          disabled={done}
                          className="w-full"
                          onClick={() => completeFestivalActivityAction(act.id)}
                        >
                          {done ? 'Sudah Terbantu' : 'Bantu Warga'}
                        </Button>
                      </div>
                    </Panel>
                  );
                })}
              </div>

              {/* 2 Babak Pelanggan Tematik */}
              <div className="space-y-2 pt-2">
                <h4 className="ms-text-body font-bold ms-text-cyan flex items-center gap-2">
                  <Users className="w-4 h-4" aria-hidden="true" />
                  <span>Pelanggan Tematik (2 Babak Kisah Gang)</span>
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {activeSpec.themedCustomerActs.map((act) => {
                    const heard = actedCustomerNums.includes(act.act);
                    return (
                      <Panel key={act.act} variant="inset" className="p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="ms-text-body font-bold ms-text-amber">
                            Babak {act.act} · {act.customerName}
                          </span>
                          <Badge tone={heard ? 'success' : 'info'} showSymbol={false}>
                            {heard ? 'Sudah Menyapa' : 'Menunggu'}
                          </Badge>
                        </div>
                        <p className="ms-text-caption ms-text-cream">
                          "{heard ? act.completionLine : act.requestLine}"
                        </p>
                        {!heard && (
                          <Button
                            variant="secondary"
                            onClick={() => setActedCustomerNums((prev) => [...prev, act.act])}
                          >
                            Catat Pesanan Warga
                          </Button>
                        )}
                      </Panel>
                    );
                  })}
                </div>
              </div>

              {/* Sinergi Lintas Sistem */}
              <Panel variant="inset" className="p-3 space-y-2">
                <p className="ms-text-caption font-mono font-bold ms-text-cyan">
                  Koneksi Lintas Sistem Malam Ini:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 ms-text-caption ms-text-cream">
                  <div className="flex items-start gap-2">
                    <Hammer className="w-4 h-4 ms-text-amber shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{activeSpec.crossSystemLinks.exhibitionBonusHint}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Trophy className="w-4 h-4 ms-text-amber shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{activeSpec.crossSystemLinks.rivalChallengeHint}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Search className="w-4 h-4 ms-text-cyan shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{activeSpec.crossSystemLinks.mysteryCaseHint}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Compass className="w-4 h-4 ms-text-cyan shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{activeSpec.crossSystemLinks.dayPhaseHint}</span>
                  </div>
                  <div className="flex items-start gap-2 md:col-span-2">
                    <Disc className="w-4 h-4 ms-text-amber shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{activeSpec.crossSystemLinks.mixtapeMoodHint}</span>
                  </div>
                </div>
              </Panel>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <p className="ms-text-caption ms-text-secondary">
                  Festival selesai otomatis setelah {FESTIVAL_BALANCE.durationDays} malam atau boleh
                  dirayakan sekarang lewat tombol kanan.
                </p>
                <Button
                  variant="secondary"
                  leftIcon={<Heart className="w-4 h-4" aria-hidden="true" />}
                  onClick={() => concludeActiveFestivalAction()}
                >
                  Rayakan &amp; Tutup Festival (Ikut Sebisanya)
                </Button>
              </div>
            </Panel>
          </div>
        )}

        {tab === 'BERLANGSUNG' && !activeSpec && (
          <div className="space-y-3">
            <Panel variant="card" className="p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="ms-text-heading ms-text-cyan">Belum Ada Festival Aktif Hari Ini</h3>
                <Badge tone="info">Jadwal Otomatis H{festivalState.scheduledNextDay}</Badge>
              </div>
              <p className="ms-text-body ms-text-cream">
                Selama 14 hari cerita utama berjalan, festival otomatis menepi supaya momen
                pelanggan inti tidak tergeser. Setelah Hari 14 (atau di Mode Santai), festival
                berikutnya ({nextAutoSpec.name}) bergulir otomatis tiap {FESTIVAL_BALANCE.cycleIntervalDays}{' '}
                hari — atau langsung kamu gelar dari daftar di bawah.
              </p>
              {festivalState.lastFestivalSummary && (
                <p className="ms-text-caption font-mono ms-text-amber">
                  Perayaan terakhir: {FESTIVALS_BY_ID[festivalState.lastFestivalSummary.festivalId]?.name}{' '}
                  (Hari {festivalState.lastFestivalSummary.dayEnded} ·{' '}
                  {festivalState.lastFestivalSummary.boardPercent}% papan)
                </p>
              )}
            </Panel>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {FESTIVALS_CATALOG.map((fest) => {
                const alreadyHeld = festivalState.completedFestivalIds.includes(fest.id);
                return (
                  <Panel key={fest.id} variant="card" className="p-3.5 flex flex-col justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="ms-text-body font-bold ms-text-amber">{fest.name}</h4>
                        <Badge tone={alreadyHeld ? 'success' : 'info'} showSymbol={false}>
                          {alreadyHeld ? 'Pernah Digelar' : 'Siap Digelar'}
                        </Badge>
                      </div>
                      <p className="ms-text-caption ms-text-cream">{fest.tagline}</p>
                      <p className="ms-text-caption ms-text-secondary">
                        Hadiah: Kaset "{fest.rewardTrackTitle}" + Dekorasi &amp; Furnitur
                      </p>
                    </div>
                    <Button
                      variant="primary"
                      disabled={!canLaunchManualFestival}
                      onClick={() => startFestivalAction(fest.id as FestivalId)}
                    >
                      {canLaunchManualFestival
                        ? 'Selenggarakan Malam Ini'
                        : 'Tersedia Penuh Pasca Hari 14'}
                    </Button>
                  </Panel>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: KATALOG 6 FESTIVAL */}
        {tab === 'KATALOG' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {FESTIVALS_CATALOG.map((fest) => {
              const completed = festivalState.completedFestivalIds.includes(fest.id);
              const isCurrent = festivalState.activeFestivalId === fest.id;
              return (
                <Panel key={fest.id} variant="card" className="p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="ms-text-body font-bold ms-text-amber">{fest.name}</h4>
                    <Badge tone={isCurrent ? 'warning' : completed ? 'success' : 'disabled'}>
                      {isCurrent ? 'Berlangsung' : completed ? 'Tercatat' : 'Mendatang'}
                    </Badge>
                  </div>
                  <p className="ms-text-caption ms-text-cream">{fest.description}</p>
                  <div className="ms-9slice-panel ms-9slice-inset p-2.5 space-y-1 ms-text-caption">
                    <p className="ms-text-cyan font-mono">
                      ♪ Kaset: {fest.rewardTrackTitle}
                    </p>
                    <p className="ms-text-secondary">
                      Tema selaras: {SHOP_THEMES_BY_ID[fest.suggestedThemeId]?.name}
                    </p>
                  </div>
                </Panel>
              );
            })}
          </div>
        )}

        {/* TAB 3: KENANGAN FESTIVAL (30 ENTRI) */}
        {tab === 'KENANGAN' && (
          <div className="space-y-3">
            <ProgressBar
              label="Koleksi Polaroid Kenangan Festival (5 per Festival)"
              value={unlockedFestMemCount}
              max={allFestivalMemoryIds.length}
              tone="warning"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {allFestivalMemoryIds.map((memId) => {
                const mem = MEMORIES_BY_ID[memId];
                if (!mem) return null;
                const unlocked = memoriesUnlocked.includes(memId);
                return (
                  <Panel
                    key={memId}
                    variant={unlocked ? 'card' : 'inset'}
                    className="p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="ms-text-body font-bold ms-text-cream">
                        {unlocked ? mem.title : 'Kenangan Festival Tersembunyi'}
                      </span>
                      <Badge tone={unlocked ? 'success' : 'disabled'} showSymbol={false}>
                        {unlocked ? 'Terbuka' : 'Siluet'}
                      </Badge>
                    </div>
                    <p className="ms-text-caption ms-text-secondary">
                      {unlocked ? `${mem.authorLabel} — "${mem.text}"` : mem.unlockHint}
                    </p>
                  </Panel>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
