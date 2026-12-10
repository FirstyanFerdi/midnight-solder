import { useEffect, useRef, useState } from 'react';
import { Award, CheckCircle2, Clock, Disc3, Gift, Heart, HelpCircle, Lightbulb, MessageSquare, Percent, Search, Wrench, XCircle } from 'lucide-react';
import { ParticlePool } from '../../art/Particles';
import { ECONOMY_BALANCE, INTERVIEW_BALANCE, WEATHER_BALANCE } from '../../data/balance';
import { COMPONENT_CATALOG } from '../../data/components';
import { COMMISSIONS_BY_ID } from '../../data/commissions';
import { getCustomerProfile } from '../../data/customers';
import { DEVICES } from '../../data/devices';
import { GUESS_CATEGORIES, INTERVIEW_QUESTIONS } from '../../data/interviews';
import { STORY_FLAGS } from '../../data/storyFlags';
import { rollOrderChallenge } from '../../engine/ChallengeEngine';
import { isBlueprintFavoriteForCustomer } from '../../engine/CraftingEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { DiagnosticGuessCategory, InterviewQuestionId } from '../../types/game';
import { formatRupiah } from '../../utils/format';
import { DialogueBox } from '../counter/DialogueBox';

export function InspectionOverlay() {
  const nightSubState = useGameStore((s) => s.nightSubState);
  const activeQueueCustomerId = useGameStore((s) => s.activeQueueCustomerId);
  const queue = useGameStore((s) => s.queue);
  const inventory = useGameStore((s) => s.inventory);
  const activeOrders = useGameStore((s) => s.activeOrders);
  const selectedOrderId = useGameStore((s) => s.selectedOrderId);
  const lastPayoutPreview = useGameStore((s) => s.lastPayoutPreview);
  const storyFlags = useGameStore((s) => s.storyFlags);
  const weather = useGameStore((s) => s.weather);
  const seed = useGameStore((s) => s.seed);
  const day = useGameStore((s) => s.day);
  const customers = useGameStore((s) => s.customers);
  const ownedUpgrades = useGameStore((s) => s.ownedUpgrades);
  const perks = useGameStore((s) => s.perks);
  const symptomRank = perks.pembaca_gejala ?? 0;
  const negoReduction = (perks.tawar_menawar ?? 0) * 0.02;
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);

  const acceptCustomerOrder = useGameStore((s) => s.acceptCustomerOrder);
  const rejectCustomerOrder = useGameStore((s) => s.rejectCustomerOrder);
  const cancelCustomerInteraction = useGameStore((s) => s.cancelCustomerInteraction);
  const completeHandover = useGameStore((s) => s.completeHandover);
  const activeCommissions = useGameStore((s) => s.activeCommissions);
  const acceptCommissionBrief = useGameStore((s) => s.acceptCommissionBrief);
  const declineCommissionBrief = useGameStore((s) => s.declineCommissionBrief);
  const activeInterview = useGameStore((s) => s.activeInterview);
  const askInterviewQuestion = useGameStore((s) => s.askInterviewQuestion);
  const submitInterviewGuess = useGameStore((s) => s.submitInterviewGuess);
  const craftedItems = useGameStore((s) => s.craftedItems);
  const giftsGivenHistory = useGameStore((s) => s.giftsGivenHistory);
  const giftCraftedItemToCustomer = useGameStore((s) => s.giftCraftedItemToCustomer);
  const tapesOwned = useGameStore((s) => s.tapesOwned);
  const tapeGiftHistory = useGameStore((s) => s.tapeGiftHistory);
  const tapeTasteKnown = useGameStore((s) => s.tapeTasteKnown);
  const giftTapeToCustomer = useGameStore((s) => s.giftTapeToCustomer);
  const zenMode = useGameStore((s) => s.settings.zenMode);
  const compactInspection = useGameStore((s) => Boolean(s.settings.compactInspection));
  const [inspectMode, setInspectMode] = useState<'INTERVIEW' | 'QUICK'>(
    compactInspection ? 'QUICK' : 'INTERVIEW'
  );
  const [commissionNegoTried, setCommissionNegoTried] = useState(false);
  const [selectedGuess, setSelectedGuess] = useState<DiagnosticGuessCategory>('SOLDER_JOINT');
  const [giftDrawerOpen, setGiftDrawerOpen] = useState(false);
  const [tapeDrawerOpen, setTapeDrawerOpen] = useState(false);
  const [giftReaction, setGiftReaction] = useState<{ text: string; lines?: string[] } | null>(
    null
  );

  useEffect(() => {
    setInspectMode(compactInspection ? 'QUICK' : 'INTERVIEW');
  }, [compactInspection, activeQueueCustomerId]);

  useEffect(() => {
    if (nightSubState !== 'INSPECTION' || !activeQueueCustomerId) return;
    const onInspectKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      const k = e.key.toLowerCase();
      if (k === 'a') {
        e.preventDefault();
        acceptCustomerOrder('NOW');
      } else if (k === 's') {
        const curQc = useGameStore
          .getState()
          .queue.find((q) => q.queueId === activeQueueCustomerId);
        if (curQc && !curQc.requiresSameNight) {
          e.preventDefault();
          acceptCustomerOrder('CARRY_OVER');
        }
      }
    };
    window.addEventListener('keydown', onInspectKey);
    return () => window.removeEventListener('keydown', onInspectKey);
  }, [nightSubState, activeQueueCustomerId, acceptCustomerOrder]);

  const confettiCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isMasterworkHandover =
    nightSubState === 'HANDOVER' && lastPayoutPreview?.resultTier === 'MASTERWORK';

  useEffect(() => {
    if (!isMasterworkHandover || reduceMotion) return;
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pool = new ParticlePool(32);
    pool.spawn('MASTERWORK_CONFETTI', canvas.width * 0.5, 48, 18, false);
    let rafId = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      pool.update(dt);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pool.render(ctx);
      if (pool.getActiveCount() > 0) {
        rafId = requestAnimationFrame(loop);
      }
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isMasterworkHandover, reduceMotion]);

  if (nightSubState !== 'INSPECTION' && nightSubState !== 'HANDOVER') {
    return null;
  }

  const qc = queue.find((q) => q.queueId === activeQueueCustomerId);

  if (nightSubState === 'HANDOVER' && lastPayoutPreview) {
    const order = activeOrders.find((o) => o.orderId === selectedOrderId);
    if (!order) return null;
    const profile = getCustomerProfile(order.customerId);
    const tierColor =
      lastPayoutPreview.resultTier === 'MASTERWORK'
        ? 'text-[#4EF0D0] border-[#4EF0D0]'
        : lastPayoutPreview.resultTier === 'FUNCTIONAL'
          ? 'text-[#F5A623] border-[#F5A623]'
          : lastPayoutPreview.resultTier === 'SHODDY'
            ? 'text-[#EAE4D3] border-[#EAE4D3]/50'
            : 'text-[#E05A47] border-[#E05A47]';

    return (
      <div className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-xl border-2 border-[#F5A623] bg-[#0F1423] p-5 shadow-2xl animate-pop-in space-y-4">
          {isMasterworkHandover && !reduceMotion && (
            <canvas
              ref={confettiCanvasRef}
              width={480}
              height={160}
              className="absolute inset-x-0 top-0 w-full h-40 pointer-events-none"
              aria-hidden="true"
            />
          )}
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#F5A623]">
              {ID_STRINGS.counter.handover.title} — {order.deviceName}
            </h3>
            <span className={`px-2.5 py-0.5 rounded border text-xs font-mono font-bold ${tierColor}`}>
              {ID_STRINGS.qualityTiers[lastPayoutPreview.resultTier]}
            </span>
          </div>

          <DialogueBox
            speaker={profile.name}
            role={profile.role}
            portraitCustomerId={profile.id}
            expression={
              lastPayoutPreview.resultTier === 'MASTERWORK' ||
              lastPayoutPreview.resultTier === 'FUNCTIONAL'
                ? 'happy'
                : 'anxious'
            }
            text={profile.handoverLines[lastPayoutPreview.resultTier]}
            reduceMotion={reduceMotion}
          />

          <div className="rounded-lg bg-[#1A3B3A]/60 border border-[#EAE4D3]/15 p-3.5 space-y-2 text-sm font-mono">
            <div className="flex justify-between">
              <span className="text-[#EAE4D3]/75">{ID_STRINGS.counter.handover.qualityLabel}</span>
              <span className="font-bold text-[#4EF0D0]">{lastPayoutPreview.qualityScore} / 100</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#EAE4D3]/75">{ID_STRINGS.counter.handover.billLabel}</span>
              <span>{formatRupiah(lastPayoutPreview.collectedServicePay)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#EAE4D3]/75">{ID_STRINGS.counter.handover.tipLabel}</span>
              <span className="text-[#4EF0D0]">+{formatRupiah(lastPayoutPreview.tip)}</span>
            </div>
            {order.challenge && (
              <div className="flex justify-between">
                <span className="text-[#EAE4D3]/75">
                  Tantangan ({order.challenge.label})
                </span>
                <span
                  className={
                    lastPayoutPreview.challengeCompleted
                      ? 'text-[#4EF0D0] font-bold'
                      : 'text-[#EAE4D3]/50'
                  }
                >
                  {lastPayoutPreview.challengeCompleted
                    ? `Berhasil (+${formatRupiah(lastPayoutPreview.challengeBonus)})`
                    : 'Terlewat (tanpa penalti)'}
                </span>
              </div>
            )}
            {lastPayoutPreview.penaltyRefund > 0 && (
              <div className="flex justify-between text-[#E05A47]">
                <span>{ID_STRINGS.counter.handover.penaltyLabel}</span>
                <span>-{formatRupiah(lastPayoutPreview.penaltyRefund)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-[#EAE4D3]/15 pt-2">
              <span className="text-[#EAE4D3]/75">{ID_STRINGS.counter.handover.repLabel}</span>
              <span
                className={
                  lastPayoutPreview.reputationDelta >= 0 ? 'text-[#4EF0D0]' : 'text-[#E05A47]'
                }
              >
                {lastPayoutPreview.reputationDelta >= 0
                  ? `+${lastPayoutPreview.reputationDelta}`
                  : lastPayoutPreview.reputationDelta}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={completeHandover}
            className="w-full py-2.5 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-sm hover:brightness-110 flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            {ID_STRINGS.counter.handover.collectButton} (
            {lastPayoutPreview.netDelta >= 0 ? '+' : ''}
            {formatRupiah(lastPayoutPreview.netDelta)})
          </button>
        </div>
      </div>
    );
  }

  if (!qc) return null;
  if (qc.commissionBriefId && COMMISSIONS_BY_ID[qc.commissionBriefId]) {
    const brief = COMMISSIONS_BY_ID[qc.commissionBriefId];
    const profileComm = getCustomerProfile(qc.customerId);
    const slotFull = activeCommissions.length >= 2;
    return (
      <div className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="w-full max-w-xl rounded-xl border-2 border-[#F5A623]/80 bg-[#0F1423] p-5 shadow-2xl animate-pop-in space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-[#EAE4D3]/15 pb-3">
            <div>
              <div className="text-xs font-mono text-[#F5A623] uppercase font-bold">
                Pesanan Khusus · Rancang Dari Nol
              </div>
              <h3 className="text-lg font-bold text-[#EAE4D3]">{brief.title}</h3>
            </div>
            <button
              type="button"
              onClick={cancelCustomerInteraction}
              className="px-2.5 py-1 rounded border border-[#EAE4D3]/20 text-xs font-mono text-[#EAE4D3]/75 hover:text-white"
            >
              Tutup
            </button>
          </div>

          <DialogueBox
            speaker={profileComm.name}
            role={profileComm.role}
            portraitCustomerId={profileComm.id}
            text={brief.briefText}
            reduceMotion={reduceMotion}
          />

          <div className="rounded-xl border border-[#4EF0D0]/30 bg-[#161B2C] p-3.5 text-xs font-mono space-y-1.5">
            <div className="flex justify-between">
              <span className="text-[#EAE4D3]/70">Target Selesai Lembut:</span>
              <span className="text-[#4EF0D0]">Hari {day + brief.deadlineDays}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#EAE4D3]/70">Tawaran Bayaran:</span>
              <span className="text-[#F5A623] font-bold">
                {formatRupiah(
                  brief.basePay + (commissionNegoTried ? brief.negotiableBonus : 0)
                )}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#EAE4D3]/70">Fokus Utama Pelanggan:</span>
              <span className="text-[#EAE4D3]">
                {brief.requiredAttrs.map((r) => r.attr).join(', ')}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {!commissionNegoTried && (
              <button
                type="button"
                onClick={() => setCommissionNegoTried(true)}
                className="px-3.5 py-2 rounded-lg border border-[#F5A623]/60 bg-[#161B2C] text-[#F5A623] text-xs font-bold hover:bg-[#1A3B3A]"
              >
                Ajukan Nego (+{formatRupiah(brief.negotiableBonus)})
              </button>
            )}
            <button
              type="button"
              disabled={slotFull}
              onClick={() => {
                const ok = acceptCommissionBrief(qc.queueId, brief.id, commissionNegoTried);
                if (ok) setCommissionNegoTried(false);
              }}
              className={`flex-1 py-2.5 px-4 rounded-lg font-bold text-xs inline-flex items-center justify-center gap-1.5 ${
                slotFull
                  ? 'bg-[#2C353D] text-[#EAE4D3]/40 cursor-not-allowed'
                  : 'bg-[#4EF0D0] text-[#0F1423] hover:brightness-110'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{slotFull ? 'Slot Penuh (Maks 2)' : 'Terima Pesanan Khusus'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCommissionNegoTried(false);
                declineCommissionBrief(qc.queueId);
              }}
              className="px-4 py-2.5 rounded-lg border border-[#EAE4D3]/25 bg-[#161B2C] text-[#EAE4D3]/80 text-xs font-semibold hover:text-white"
            >
              Tolak Ramah (Tanpa Penalti)
            </button>
          </div>
        </div>
      </div>
    );
  }
  const blueprint = DEVICES[qc.deviceId] ?? Object.values(DEVICES)[0];
  const profile = getCustomerProfile(qc.customerId);
  const stormBonus =
    weather === 'THUNDERSTORM' && blueprint.tier >= 2
      ? 1 + WEATHER_BALANCE.thunderstormTier23PayBonus
      : 1;
  const effectiveBasePay = Math.round(blueprint.basePay * stormBonus);
  const negoPay = Math.round(
    effectiveBasePay *
      (1 - Math.max(0.05, ECONOMY_BALANCE.negotiationDiscountRate - negoReduction))
  );
  const previewChallenge = !qc.isWarrantyReturn
    ? rollOrderChallenge({
        seed,
        day,
        queueId: qc.queueId,
        deviceId: qc.deviceId,
        ownedUpgrades,
        inventory,
        isCarryOver: false,
      })
    : undefined;

  return (
    <div className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-xl border-2 border-[#4EF0D0]/70 bg-[#0F1423] p-5 shadow-2xl animate-pop-in space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE4D3]/15 pb-2.5">
          <div>
            <div className="text-xs font-mono text-[#4EF0D0] uppercase">
              {inspectMode === 'INTERVIEW'
                ? 'Detektif Perbaikan · Wawancara Gejala'
                : ID_STRINGS.counter.inspection.title}
              {qc.isWarrantyReturn ? ' · GARANSI ULANG (GRATIS)' : ''}
            </div>
            <h3 className="text-lg font-bold text-[#F5A623]">{blueprint.name}</h3>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-[#EAE4D3]/20 bg-[#161B2C] p-0.5 text-[11px] font-mono">
              <button
                type="button"
                onClick={() => setInspectMode('INTERVIEW')}
                className={`px-2.5 py-1 rounded inline-flex items-center gap-1 ${
                  inspectMode === 'INTERVIEW'
                    ? 'bg-[#4EF0D0] text-[#0F1423] font-bold'
                    : 'text-[#EAE4D3]/75 hover:text-[#EAE4D3]'
                }`}
              >
                <MessageSquare className="w-3 h-3" />
                <span>Wawancara</span>
              </button>
              <button
                type="button"
                onClick={() => setInspectMode('QUICK')}
                className={`px-2.5 py-1 rounded inline-flex items-center gap-1 ${
                  inspectMode === 'QUICK'
                    ? 'bg-[#F5A623] text-[#0F1423] font-bold'
                    : 'text-[#EAE4D3]/75 hover:text-[#EAE4D3]'
                }`}
              >
                <Search className="w-3 h-3" />
                <span>Inspeksi Cepat</span>
              </button>
            </div>
            <span className="px-2.5 py-1 rounded bg-[#1A3B3A] border border-[#4EF0D0]/40 text-xs font-mono">
              {ID_STRINGS.counter.inspection.tierLabel} {blueprint.tier}
            </span>
          </div>
        </div>

        {compactInspection ? (
          <div className="rounded-lg bg-[#12192B] border border-[#EAE4D3]/15 px-3 py-2 text-xs text-[#EAE4D3]/85">
            <strong className="text-[#F5A623]">{profile.name}:</strong> "{qc.greetingLine}"
          </div>
        ) : (
          <DialogueBox
            speaker={profile.name}
            role={profile.role}
            portraitCustomerId={profile.id}
            text={qc.greetingLine}
            reduceMotion={reduceMotion}
          />
        )}

        {inspectMode === 'INTERVIEW' && activeInterview?.queueId === qc.queueId && (
          <div className="rounded-xl border border-[#4EF0D0]/35 bg-[#12192B] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-[#4EF0D0] font-bold inline-flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>
                  Ajukan Pertanyaan ({activeInterview.askedIds.length}/
                  {INTERVIEW_BALANCE.maxQuestionsPerOrder})
                </span>
              </span>
              <span className="text-[#EAE4D3]/65">
                {zenMode
                  ? 'Zen: Tanpa batas waktu · Kesabaran tetap'
                  : '1 mnt game/tanya · Kesabaran tamu tidak turun saat bercerita'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {INTERVIEW_QUESTIONS.map((q) => {
                const asked = activeInterview.askedIds.includes(q.id as InterviewQuestionId);
                const limitHit =
                  activeInterview.askedIds.length >= INTERVIEW_BALANCE.maxQuestionsPerOrder;
                return (
                  <button
                    key={q.id}
                    type="button"
                    disabled={asked || limitHit}
                    onClick={() => askInterviewQuestion(qc.queueId, q.id)}
                    title={q.questionText}
                    className={`min-h-[34px] px-2.5 py-1.5 rounded-lg border text-left text-xs font-mono transition-colors ${
                      asked
                        ? 'bg-[#1E5631]/40 border-[#4EF0D0]/45 text-[#4EF0D0]'
                        : limitHit
                          ? 'bg-[#161B2C]/50 border-[#EAE4D3]/10 text-[#EAE4D3]/35 cursor-not-allowed'
                          : 'bg-[#161B2C] border-[#EAE4D3]/20 text-[#EAE4D3] hover:border-[#F5A623]'
                    }`}
                  >
                    {asked ? `✓ ${q.shortLabel}` : q.shortLabel}
                  </button>
                );
              })}
            </div>

            {activeInterview.answers.length > 0 && (
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {activeInterview.answers.map((ans) => (
                  <div
                    key={ans.questionId}
                    className="rounded-lg border border-[#EAE4D3]/15 bg-[#0F1423] p-2.5 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 font-mono">
                      <span className="text-[#F5A623] font-bold">{ans.label}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] ${
                          ans.isDecoy
                            ? 'bg-[#2C353D] text-[#EAE4D3]/75'
                            : 'bg-[#1E5631] text-[#4EF0D0]'
                        }`}
                      >
                        {ans.isDecoy ? 'Cerita Pemilik' : 'Petunjuk Jitu'}
                      </span>
                    </div>
                    <p className="text-[#EAE4D3]/90 leading-snug">{ans.answerText}</p>
                    <div className="text-[11px] font-mono text-[#4EF0D0]/90 flex items-center gap-1">
                      <Lightbulb className="w-3 h-3 shrink-0" />
                      <span>{ans.hintText}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeInterview.storyDetailLines && activeInterview.storyDetailLines.length > 0 && (
              <div className="rounded-lg border border-[#F5A623]/45 bg-[#2A2112]/60 p-2.5 text-xs space-y-1">
                <div className="font-mono text-[10px] text-[#F5A623] uppercase">
                  Detail Cerita Pelanggan Terbuka (+1 Affinity)
                </div>
                {activeInterview.storyDetailLines.map((ln, idx) => (
                  <p key={idx} className="text-[#EAE4D3]/90">
                    {ln}
                  </p>
                ))}
              </div>
            )}

            {activeInterview.askedIds.length >= 1 && (
              <div className="border-t border-[#EAE4D3]/15 pt-2.5 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#F5A623] font-bold">
                    Dugaan Kerusakan (Opsional)
                  </span>
                  <span className="text-[#EAE4D3]/65">
                    Benar: +8 XP, +1 part, Aliran +0,5 · Salah: 0 penalti
                  </span>
                </div>

                {activeInterview.guessEval ? (
                  <div
                    className={`rounded-lg border p-2.5 text-xs font-mono space-y-1 ${
                      activeInterview.guessEval.correct
                        ? 'bg-[#1E5631]/65 border-[#4EF0D0] text-[#4EF0D0]'
                        : 'bg-[#161B2C] border-[#EAE4D3]/20 text-[#EAE4D3]/85'
                    }`}
                  >
                    <div className="font-bold">
                      {activeInterview.guessEval.correct
                        ? '✓ Dugaan Benar!'
                        : '• Dugaan Meleset Tipis'}
                    </div>
                    <div>{activeInterview.guessEval.reactionText}</div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <select
                      aria-label="Pilih dugaan jenis kerusakan"
                      value={selectedGuess}
                      onChange={(e) => setSelectedGuess(e.target.value as DiagnosticGuessCategory)}
                      className="flex-1 min-h-[34px] px-2.5 py-1.5 rounded bg-[#0F1423] border border-[#EAE4D3]/25 text-xs font-mono text-[#EAE4D3]"
                    >
                      {GUESS_CATEGORIES.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.label} — {g.shortHint}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => submitInterviewGuess(qc.queueId, selectedGuess)}
                      className="min-h-[34px] px-3.5 py-1.5 rounded bg-[#4EF0D0] text-[#0F1423] font-bold text-xs font-mono hover:brightness-110 shrink-0"
                    >
                      Kunci Dugaan
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {(profile.traitLabel || (customers[profile.id] && !customers[profile.id].isMainCast)) && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded bg-[#161B2C] border border-[#EAE4D3]/15 text-xs font-mono">
            {profile.traitLabel ? (
              <span className="text-[#EAE4D3]/85">
                <strong className="text-[#F5A623]">Sifat {profile.traitLabel}:</strong>{' '}
                {profile.traitNote}
              </span>
            ) : (
              <span />
            )}
            {customers[profile.id] && !customers[profile.id].isMainCast && (
              <span className="text-[#4EF0D0] shrink-0">
                Langganan · Affinity {customers[profile.id].affinity}/10
              </span>
            )}
          </div>
        )}

        {qc.storyEventId === 'story_d5_mira_tape' &&
          storyFlags[STORY_FLAGS.MIRA_DISCOUNT] && (
            <div className="px-3 py-1.5 rounded bg-[#4EF0D0]/15 border border-[#4EF0D0]/40 text-xs font-mono text-[#4EF0D0]">
              Diskon khusus Mira (-30% jasa) aktif untuk pesanan ini.
            </div>
          )}

        <div className="rounded-lg bg-[#1A3B3A]/55 border border-[#EAE4D3]/15 p-3.5 space-y-2.5 text-sm">
          <div>
            <div className="text-xs font-mono text-[#EAE4D3]/65">
              {ID_STRINGS.counter.inspection.symptomLabel}
            </div>
            <div className="text-[#EAE4D3]">{blueprint.symptomText}</div>
          </div>

          <div>
            <div className="text-xs font-mono text-[#EAE4D3]/65 mb-1">
              {ID_STRINGS.counter.inspection.partsLabel}
            </div>
            <div className="flex flex-wrap gap-2">
              {blueprint.estimatedParts.map((partKey) => {
                const meta = COMPONENT_CATALOG[partKey];
                const stock = inventory[partKey];
                const exactNeeded = blueprint.modules.filter(
                  (m) => m.requiredPart === partKey
                ).length;
                return (
                  <span
                    key={partKey}
                    className={`px-2 py-0.5 rounded text-xs font-mono border ${
                      stock > 0
                        ? 'bg-[#1E5631]/50 border-[#4EF0D0]/40 text-[#EAE4D3]'
                        : 'bg-[#E05A47]/20 border-[#E05A47] text-[#E05A47]'
                    }`}
                  >
                    {meta.shortName}
                    {symptomRank >= 1 && exactNeeded > 0 ? ` ×${exactNeeded}` : ''} (Stok: {stock})
                  </span>
                );
              })}
            </div>
            {symptomRank >= 2 && (
              <div className="mt-1.5 text-[11px] font-mono text-[#4EF0D0]">
                Pembaca Gejala: {blueprint.modules.length} modul (
                {blueprint.modules.map((m) => `Diff ${m.difficulty}`).join(', ')})
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-[#EAE4D3]/10 font-mono text-xs">
            <span className="text-[#EAE4D3]/70">{ID_STRINGS.counter.inspection.payLabel}</span>
            <span className="text-[#F5A623] font-bold">
              {formatRupiah(effectiveBasePay)} + komponen
              {stormBonus > 1 && (
                <span className="ml-1.5 text-[#4EF0D0]">(+20% Badai)</span>
              )}
            </span>
          </div>
        </div>

        {qc.requiresSameNight && (
          <div className="px-3 py-1.5 rounded bg-[#3D2E15] border border-[#F5A623]/60 text-xs font-mono text-[#F5A623]">
            Malam Minggu: pelanggan butuh selesai malam ini (opsi Titip nonaktif).
          </div>
        )}

        {previewChallenge && (
          <div className="px-3 py-2 rounded-lg bg-[#1A3B3A]/75 border border-[#F5A623]/55 text-xs space-y-0.5">
            <div className="font-mono font-bold text-[#F5A623] inline-flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" />
              <span>
                Tantangan Opsional: {previewChallenge.label} (+
                {Math.round(previewChallenge.rewardBonusRate * 100)}% bonus, +{previewChallenge.xpBonus} XP)
              </span>
            </div>
            <div className="text-[#EAE4D3]/80">
              {previewChallenge.description} <span className="text-[#4EF0D0]">(Gagal = tanpa penalti)</span>
            </div>
          </div>
        )}

        {(craftedItems.length > 0 || giftReaction) && (
          <div className="rounded-lg border border-[#4EF0D0]/30 bg-[#161B2C] p-3 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono font-bold text-[#4EF0D0] inline-flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5" />
                <span>Hadiah Rakitan untuk {profile.name} (Opsional)</span>
              </span>
              {craftedItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => setGiftDrawerOpen((v) => !v)}
                  className="px-2 py-0.5 rounded bg-[#0F1423] border border-[#4EF0D0]/40 text-[11px] font-mono text-[#4EF0D0]"
                >
                  {giftDrawerOpen ? 'Tutup' : `Pilih Hadiah (${craftedItems.length})`}
                </button>
              )}
            </div>

            {giftReaction && (
              <div className="rounded bg-[#1E5631]/45 border border-[#4EF0D0]/40 p-2 space-y-1 text-[#EAE4D3]">
                <div className="font-mono text-[11px] text-[#4EF0D0]">{giftReaction.text}</div>
                {giftReaction.lines?.map((ln, idx) => (
                  <p key={idx} className="italic">
                    "{ln}"
                  </p>
                ))}
              </div>
            )}

            {giftDrawerOpen && craftedItems.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {craftedItems.map((it) => {
                  const isFav = isBlueprintFavoriteForCustomer(
                    it.blueprintId,
                    profile.id,
                    profile.traitLabel
                  );
                  const giftedTonight = giftsGivenHistory.some(
                    (g) => g.day === day && g.customerId === profile.id
                  );
                  return (
                    <button
                      key={it.uid}
                      type="button"
                      disabled={giftedTonight}
                      onClick={() => {
                        const res = giftCraftedItemToCustomer(it.uid, qc.queueId);
                        if (res) {
                          setGiftReaction({
                            text: res.reactionLine,
                            lines: res.dialogueLines,
                          });
                          setGiftDrawerOpen(false);
                        }
                      }}
                      className="px-2.5 py-1 rounded bg-[#0F1423] border border-[#F5A623]/40 hover:border-[#4EF0D0] disabled:opacity-45 text-[11px] font-mono inline-flex items-center gap-1"
                    >
                      {isFav && <Heart className="w-3 h-3 text-[#F5A623] fill-[#F5A623]" />}
                      <span>{it.name}</span>
                      <span className="text-[#4EF0D0]">{isFav ? '(+3♡)' : '(+1♡)'}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {(tapesOwned.length > 0 || (tapeTasteKnown[profile.id]?.length ?? 0) > 0) && (
          <div className="rounded-lg border border-[#F5A623]/30 bg-[#161B2C] p-3 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono font-bold text-[#F5A623] inline-flex items-center gap-1.5">
                <Disc3 className="w-3.5 h-3.5" />
                <span>Hadiahkan Kaset Mixtape (Opsional)</span>
              </span>
              {tapesOwned.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTapeDrawerOpen((v) => !v)}
                  className="px-2 py-0.5 rounded bg-[#0F1423] border border-[#F5A623]/40 text-[11px] font-mono text-[#F5A623]"
                >
                  {tapeDrawerOpen ? 'Tutup' : `Pilih Kaset (${tapesOwned.length})`}
                </button>
              )}
            </div>
            {(tapeTasteKnown[profile.id]?.length ?? 0) > 0 && (
              <div className="text-[11px] font-mono text-[#4EF0D0]/90">
                Selera diketahui: {tapeTasteKnown[profile.id].slice(0, 2).join(' · ')}
              </div>
            )}
            {tapeDrawerOpen && tapesOwned.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {tapesOwned.map((t) => {
                  const giftedAlready = tapeGiftHistory.some(
                    (g) =>
                      g.recipientId === profile.id &&
                      (g.dayGiven === day || g.tapeId === t.id)
                  );
                  return (
                    <button
                      key={t.id}
                      type="button"
                      disabled={giftedAlready}
                      onClick={() => {
                        const res = giftTapeToCustomer(t.id, qc.queueId);
                        if (res) {
                          setGiftReaction({
                            text: res.reactionLine,
                            lines: res.dialogueLines,
                          });
                          setTapeDrawerOpen(false);
                        }
                      }}
                      className="px-2.5 py-1 rounded bg-[#0F1423] border border-[#4EF0D0]/40 hover:border-[#F5A623] disabled:opacity-45 text-[11px] font-mono inline-flex items-center gap-1"
                    >
                      <Disc3 className="w-3 h-3 text-[#4EF0D0]" />
                      <span>{t.title}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => acceptCustomerOrder('NOW')}
            className="px-3 py-2.5 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-sm hover:brightness-110 flex items-center justify-center gap-1.5"
          >
            <Wrench className="w-4 h-4" />
            <span>{ID_STRINGS.counter.inspection.acceptNow}</span>
            <kbd className="text-[10px] font-mono px-1 rounded bg-[#0F1423]/15">A</kbd>
          </button>

          <button
            type="button"
            disabled={Boolean(qc.requiresSameNight)}
            title={
              qc.requiresSameNight
                ? 'Malam Minggu: pelanggan meminta selesai malam ini'
                : undefined
            }
            onClick={() => acceptCustomerOrder('CARRY_OVER')}
            className="px-3 py-2.5 rounded-lg bg-[#1A3B3A] border border-[#4EF0D0]/50 text-[#EAE4D3] font-semibold text-sm hover:bg-[#1E5631] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
          >
            <Clock className="w-4 h-4 text-[#4EF0D0]" />
            <span>
              {qc.requiresSameNight
                ? 'Titip Nonaktif (Same-Night)'
                : ID_STRINGS.counter.inspection.acceptCarryOver}
            </span>
            {!qc.requiresSameNight && (
              <kbd className="text-[10px] font-mono px-1 rounded bg-[#080B14] border border-[#4EF0D0]/30">S</kbd>
            )}
          </button>

          <button
            type="button"
            onClick={() => acceptCustomerOrder('NEGO')}
            className="px-3 py-2 rounded-lg bg-[#1A3B3A]/70 border border-[#F5A623]/40 text-[#EAE4D3] text-xs font-semibold hover:border-[#F5A623] flex items-center justify-center gap-1.5"
          >
            <Percent className="w-3.5 h-3.5 text-[#F5A623]" />
            {ID_STRINGS.counter.inspection.negotiate} ({formatRupiah(negoPay)})
          </button>

          <button
            type="button"
            onClick={rejectCustomerOrder}
            className="px-3 py-2 rounded-lg bg-[#E05A47]/15 border border-[#E05A47]/50 text-[#E05A47] text-xs font-semibold hover:bg-[#E05A47]/25 flex items-center justify-center gap-1.5"
          >
            <XCircle className="w-3.5 h-3.5" />
            {ID_STRINGS.counter.inspection.reject}
          </button>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={cancelCustomerInteraction}
            className="text-xs text-[#EAE4D3]/65 hover:text-[#EAE4D3] underline"
          >
            {ID_STRINGS.counter.inspection.close}
          </button>
        </div>
      </div>
    </div>
  );
}
