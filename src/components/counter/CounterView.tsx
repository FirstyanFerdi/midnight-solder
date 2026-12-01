import { Bell, BookOpenCheck, Check, Eye, Wrench } from 'lucide-react';
import { TIME_BALANCE } from '../../data/balance';
import { getCustomerProfile } from '../../data/customers';
import { DEVICES } from '../../data/devices';
import { getEffectiveStats } from '../../engine/UpgradeEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { ClockWidget } from '../hud/ClockWidget';
import { CustomerSprite } from './CustomerSprite';
import { DialogueBox } from './DialogueBox';
import { RainCanvas } from './RainCanvas';

export function CounterView() {
  const weather = useGameStore((s) => s.weather);
  const seed = useGameStore((s) => s.seed);
  const day = useGameStore((s) => s.day);
  const isWeekendRush = useGameStore((s) => s.isWeekendRush);
  const settings = useGameStore((s) => s.settings);
  const clockMinutes = useGameStore((s) => s.clockMinutes);
  const viewMode = useGameStore((s) => s.viewMode);
  const isPaused = useGameStore((s) => s.isPaused);
  const queue = useGameStore((s) => s.queue);
  const scheduledArrivals = useGameStore((s) => s.scheduledArrivals);
  const activeOrders = useGameStore((s) => s.activeOrders);
  const ownedUpgrades = useGameStore((s) => s.ownedUpgrades);
  const lastHandoverMessage = useGameStore((s) => s.lastHandoverMessage);
  const effectiveStats = getEffectiveStats(ownedUpgrades);

  const openCustomerInspection = useGameStore((s) => s.openCustomerInspection);
  const setViewMode = useGameStore((s) => s.setViewMode);
  const closeShopToLedger = useGameStore((s) => s.closeShopToLedger);

  const isClosingTime = clockMinutes >= TIME_BALANCE.nightDurationMinutes;
  const allArrivalsSpawned = scheduledArrivals.every((a) => a.spawned);
  const hasSameNightPending = activeOrders.some(
    (o) => !o.isCarryOver && (o.status === 'IN_PROGRESS' || o.status === 'READY')
  );
  const canCloseEarly = allArrivalsSpawned && queue.length === 0 && !hasSameNightPending;

  const frontCustomer = queue[0] ?? null;
  const frontProfile = frontCustomer ? getCustomerProfile(frontCustomer.customerId) : null;

  return (
    <div className="relative flex-1 flex flex-col justify-between overflow-hidden bg-[#0F1423]">
      {/* Jendela besar berembun + hujan 60 FPS */}
      <div className="relative flex-1 min-h-[380px] border-b-4 border-[#2A241E]">
        <RainCanvas
          weather={weather}
          reduceMotion={settings.reduceMotion}
          seed={seed + day * 17}
          isPaused={isPaused}
          isWeekendRush={isWeekendRush}
          onLightning={() => SoundEngine.playThunder()}
        />

        {/* Bingkai jendela kios */}
        <div className="relative z-10 h-full px-8 py-6 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            {/* Neon luar jendela */}
            <div
              className={`px-4 py-2 rounded-lg border-2 bg-[#0F1423]/75 transition-all ${
                isWeekendRush
                  ? 'border-[#F5A623] shadow-[0_0_32px_rgba(245,166,35,0.55)]'
                  : 'border-[#4EF0D0] shadow-[0_0_24px_rgba(78,240,208,0.35)]'
              }`}
            >
              <div className="font-mono text-xs tracking-[0.25em] text-[#4EF0D0] font-bold">
                {isWeekendRush ? 'MALAM MINGGU · RAME' : 'SERVIS ELEKTRONIK'}
              </div>
              <div className="font-mono text-xl font-black tracking-widest text-[#F5A623] drop-shadow">
                BUKA · 21–03
              </div>
            </div>

            {/* Jam dinding analog kios */}
            <div className="flex items-center gap-3">
              {effectiveStats.hasCatBaut && (
                <div
                  className="rounded-xl border border-[#F5A623]/40 bg-[#0F1423]/85 px-3 py-2 flex items-center gap-2"
                  title="Kucing Kampung 'Baut' — Kesabaran pelanggan +25%"
                >
                  <svg width="32" height="32" viewBox="0 0 36 36" aria-label="Kucing Baut">
                    <ellipse cx="18" cy="24" rx="11" ry="8" fill="#D98A3C" />
                    <circle cx="14" cy="14" r="7" fill="#D98A3C" />
                    <polygon points="8,11 10,4 14,9" fill="#D98A3C" />
                    <polygon points="15,9 19,4 20,11" fill="#D98A3C" />
                    <path d="M10 14 Q12 16 14 14" stroke="#0F1423" strokeWidth="1.5" fill="none" />
                    <path d="M16 14 Q18 16 20 14" stroke="#0F1423" strokeWidth="1.5" fill="none" />
                  </svg>
                  <div className="text-[10px] font-mono leading-tight">
                    <div className="text-[#F5A623] font-bold">Baut</div>
                    <div className="text-[#4EF0D0]">Zzz (+25%)</div>
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-[#F5A623]/40 bg-[#0F1423]/80 px-4 py-2.5 backdrop-blur-sm">
                <ClockWidget
                  clockMinutes={clockMinutes}
                  viewMode={viewMode}
                  zenMode={settings.zenMode}
                  isPaused={isPaused}
                  size="lg"
                />
              </div>
            </div>
          </div>

          {/* Area siluet pelanggan di depan konter */}
          <div className="flex items-end justify-center gap-8 pt-4">
            {queue.length === 0 ? (
              <div className="mb-8 px-6 py-4 rounded-xl border border-[#EAE4D3]/15 bg-[#0F1423]/75 text-center max-w-md backdrop-blur-sm">
                <div className="flex items-center justify-center gap-2 text-[#F5A623] font-semibold">
                  <Bell className="w-4 h-4" />
                  <span>{ID_STRINGS.counter.idleTitle}</span>
                </div>
                <p className="mt-1 text-xs text-[#EAE4D3]/75">{ID_STRINGS.counter.idleSub}</p>
              </div>
            ) : (
              queue.map((qc, idx) => {
                const readyOrder = activeOrders.find(
                  (o) =>
                    (qc.carryOverOrderId && o.orderId === qc.carryOverOrderId && o.status === 'READY') ||
                    (o.customerId === qc.customerId &&
                      o.deviceId === qc.deviceId &&
                      o.status === 'READY')
                );
                const waitingOrder = activeOrders.find(
                  (o) =>
                    o.customerId === qc.customerId &&
                    o.deviceId === qc.deviceId &&
                    o.status === 'IN_PROGRESS'
                );
                const deviceName = DEVICES[qc.deviceId]?.name ?? qc.deviceId;
                const patienceRatio = Math.max(0, Math.min(1, qc.patience / qc.maxPatience));
                const barColor =
                  patienceRatio > 0.5
                    ? 'bg-[#4EF0D0]'
                    : patienceRatio > 0.25
                      ? 'bg-[#F5A623]'
                      : 'bg-[#E05A47]';

                return (
                  <div
                    key={qc.queueId}
                    className="flex flex-col items-center gap-2 animate-pop-in bg-[#0F1423]/75 px-4 py-3 rounded-xl border border-[#EAE4D3]/20 backdrop-blur-sm"
                  >
                    <CustomerSprite customerId={qc.customerId} isActive={idx === 0} />

                    <div className="text-center">
                      <div className="text-sm font-bold text-[#EAE4D3]">{qc.customerName}</div>
                      <div className="text-xs font-mono text-[#F5A623]">{deviceName}</div>
                      {qc.requiresSameNight && (
                        <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded bg-[#F5A623]/20 text-[#F5A623] text-[10px] font-mono">
                          Same-Night
                        </span>
                      )}
                    </div>

                    {/* Bar kesabaran */}
                    <div className="w-36">
                      <div className="flex justify-between text-[10px] font-mono text-[#EAE4D3]/70 mb-0.5">
                        <span>{ID_STRINGS.counter.patienceLabel}</span>
                        <span>
                          {settings.zenMode ? ID_STRINGS.counter.zenPatience : `${Math.ceil(qc.patience)}s`}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#EAE4D3]/15 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-150 ${
                            settings.zenMode ? 'bg-[#4EF0D0] w-full' : barColor
                          }`}
                          style={settings.zenMode ? undefined : { width: `${patienceRatio * 100}%` }}
                        />
                      </div>
                    </div>

                    {readyOrder ? (
                      <button
                        type="button"
                        onClick={() => openCustomerInspection(qc.queueId)}
                        className="w-full px-3 py-1.5 rounded bg-[#4EF0D0] text-[#0F1423] font-bold text-xs inline-flex items-center justify-center gap-1.5 hover:brightness-110"
                      >
                        <Check className="w-3.5 h-3.5" />
                        {ID_STRINGS.counter.handoverButton}
                      </button>
                    ) : waitingOrder ? (
                      <button
                        type="button"
                        onClick={() => setViewMode('WORKBENCH')}
                        className="w-full px-3 py-1.5 rounded bg-[#1A3B3A] border border-[#F5A623]/60 text-[#F5A623] font-semibold text-xs inline-flex items-center justify-center gap-1.5 hover:bg-[#1E5631]"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        Lanjut Servis
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openCustomerInspection(qc.queueId)}
                        className="w-full px-3 py-1.5 rounded bg-[#F5A623] text-[#0F1423] font-bold text-xs inline-flex items-center justify-center gap-1.5 hover:brightness-110"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {ID_STRINGS.counter.inspectButton}
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Meja konter bawah: kotak dialog retro + tombol aksi */}
      <div className="bg-[#161B2C] px-8 py-5 flex items-center justify-between gap-6 border-t border-[#F5A623]/25">
        <div className="flex-1 max-w-2xl">
          {frontCustomer && frontProfile ? (
            <DialogueBox
              speaker={frontProfile.name}
              role={frontProfile.role}
              text={frontCustomer.greetingLine}
              reduceMotion={settings.reduceMotion}
            />
          ) : lastHandoverMessage ? (
            <DialogueBox
              speaker="Catatan Konter"
              text={lastHandoverMessage}
              reduceMotion={settings.reduceMotion}
            />
          ) : (
            <DialogueBox
              speaker="Kios Korslet Kenangan"
              text={
                isClosingTime
                  ? ID_STRINGS.counter.closingTimeNote
                  : ID_STRINGS.counter.queueEmpty
              }
              reduceMotion={settings.reduceMotion}
            />
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('WORKBENCH')}
            className="px-4 py-3 rounded-lg bg-[#1A3B3A] border border-[#4EF0D0]/50 text-[#EAE4D3] font-semibold text-sm hover:bg-[#1E5631] inline-flex items-center gap-2 transition-colors"
          >
            <Wrench className="w-4 h-4 text-[#4EF0D0]" />
            <span>{ID_STRINGS.hud.toWorkbench}</span>
          </button>

          {(isClosingTime || canCloseEarly) && (
            <button
              type="button"
              onClick={closeShopToLedger}
              className="px-4 py-3 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-sm hover:brightness-110 inline-flex items-center gap-2 shadow-lg animate-pop-in"
            >
              <BookOpenCheck className="w-4 h-4" />
              <span>{ID_STRINGS.counter.closeShopNow}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
