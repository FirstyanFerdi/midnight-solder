import { Award, Flame, Ghost, Play, Sparkles, Swords, Trophy, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { RIVAL_BALANCE } from '../../data/balance';
import { DEVICES } from '../../data/devices';
import {
  buildRivalGhostForRound,
  composeJarotAtmosphereReaction,
  evaluateRivalMatchOutcome,
  generateRivalMatchRounds,
  isRivalMatchAvailableToday,
  JAROT_TRIAL_TECHNIQUE_INFO,
  pickRivalStyleForDay,
  RIVAL_PROFILE_META,
  RIVAL_SEASON_TITLE_LABELS,
  scoreAndCompareRivalRound,
} from '../../engine/RivalEngine';
import { getTotalGangWarmth } from '../../engine/NeighborhoodEngine';
import { useGameStore } from '../../store/useGameStore';
import {
  MiniGameResult,
  RepairModule,
  RivalMatchRecord,
  RivalRoundComparison,
} from '../../types/game';
import { clamp } from '../../utils/math';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';
import { getMiniGameDefinition } from '../minigames/core/MiniGameRegistry';
import { MiniGameShell } from '../minigames/core/MiniGameShell';

interface RivalMatchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type MatchViewStep = 'BRIEFING' | 'PLAY_ROUND' | 'ROUND_RESULT' | 'MATCH_SUMMARY';

export function RivalMatchModal({ isOpen, onClose }: RivalMatchModalProps) {
  const day = useGameStore((s) => s.day);
  const seed = useGameStore((s) => s.seed);
  const level = useGameStore((s) => s.level);
  const endlessMode = useGameStore((s) => s.endlessMode);
  const seasonsProgress = useGameStore((s) => s.seasonsProgress);
  const settings = useGameStore((s) => s.settings);
  const rivalState = useGameStore((s) => s.rivalState);
  const ambienceScore = useGameStore((s) => s.ambienceScore);
  const neighborhoodWarmth = useGameStore((s) => s.neighborhoodWarmth);
  const etalaseCount = useGameStore((s) => s.etalaseHeirloomIds.length);
  const startRivalrySeason = useGameStore((s) => s.startRivalrySeason);
  const recordRivalMatchResult = useGameStore((s) => s.recordRivalMatchResult);
  const triggerJarotArcIfPending = useGameStore((s) => s.triggerJarotArcIfPending);

  const [step, setStep] = useState<MatchViewStep>('BRIEFING');
  const [roundIdx, setRoundIdx] = useState(0);
  const [completedRounds, setCompletedRounds] = useState<RivalRoundComparison[]>([]);
  const [latestRecord, setLatestRecord] = useState<RivalMatchRecord | null>(null);
  const [streakBiasSnapshot] = useState(() => {
    const recent = rivalState.matchHistory.slice(0, 3);
    if (recent.length < 3) return 0;
    if (recent.every((m) => m.overallWinner === 'RIVAL')) return -0.04;
    if (recent.every((m) => m.overallWinner === 'PLAYER')) return 0.04;
    return 0;
  });

  useEffect(() => {
    if (!isOpen) {
      setStep('BRIEFING');
      setRoundIdx(0);
      setCompletedRounds([]);
      setLatestRecord(null);
    }
  }, [isOpen]);

  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen && step !== 'PLAY_ROUND', modalRef, onClose);

  const matchIndex = rivalState.matchesPlayed;
  const rivalStyle = useMemo(
    () => pickRivalStyleForDay(seed, day, matchIndex),
    [day, matchIndex, seed]
  );
  const roundSpecs = useMemo(
    () => generateRivalMatchRounds(seed, day, matchIndex, level),
    [day, level, matchIndex, seed]
  );

  const availability = useMemo(
    () =>
      isRivalMatchAvailableToday({
        day,
        endlessMode,
        hasActiveSeason: Boolean(seasonsProgress?.activeSeasonId),
        rivalryEnabled: settings.rivalryEnabled,
        lastMatchDay: rivalState.lastMatchDay,
      }),
    [day, endlessMode, rivalState.lastMatchDay, seasonsProgress?.activeSeasonId, settings.rivalryEnabled]
  );

  const currentRoundSpec = roundSpecs[roundIdx] ?? roundSpecs[0];
  const currentRoundGhostData = useMemo(() => {
    if (!currentRoundSpec) return null;
    return buildRivalGhostForRound({
      roundSpec: currentRoundSpec,
      recentPlayerQ: rivalState.recentPlayerQ,
      style: rivalStyle,
      recordedAtDay: day,
      streakBias: streakBiasSnapshot,
    });
  }, [currentRoundSpec, day, rivalState.recentPlayerQ, rivalStyle, streakBiasSnapshot]);

  const currentDef = currentRoundSpec
    ? getMiniGameDefinition(currentRoundSpec.moduleType)
    : undefined;

  if (!isOpen) return null;

  const activeTrialValid =
    rivalState.trialTechniqueId && day <= rivalState.trialTechniqueExpiresDay;

  const activeRepairModule: RepairModule | null =
    currentRoundSpec && currentDef
      ? {
          id: `rival_round_${currentRoundSpec.roundIndex}_${currentRoundSpec.seed}`,
          label: `Ronde ${currentRoundSpec.roundIndex + 1} · ${DEVICES[currentRoundSpec.deviceId]?.name ?? currentRoundSpec.deviceId}`,
          type: currentRoundSpec.moduleType,
          variant: currentRoundSpec.variant,
          moduleSeed: currentRoundSpec.seed,
          position: { x: 50, y: 50 },
          requiredPart:
            currentRoundSpec.moduleType === 'COMPONENT_SWAP' ? 'capacitor' : undefined,
          difficulty: currentRoundSpec.difficulty,
          isDiagnosed: true,
          isCompleted: false,
          accuracyScore: 0,
        }
      : null;

  const handleRoundCompleted = (res: MiniGameResult) => {
    if (!currentRoundSpec) return;
    const playerQ = clamp(Math.round(res.accuracy * 10) / 10, 0, 100);
    const playerDurationSec = clamp(Math.round((res.durationMs / 1000) * 10) / 10, 4, 90);
    const playerCleanliness = clamp(
      90 + (res.flawless ? 8 : res.accuracy >= 85 ? 4 : 0) - res.mistakes * 4 - (res.skipped ? 15 : 0),
      60,
      100
    );

    const { comparison } = scoreAndCompareRivalRound({
      roundSpec: currentRoundSpec,
      playerQ,
      playerDurationSec,
      playerCleanliness,
      recentPlayerQ: rivalState.recentPlayerQ,
      style: rivalStyle,
      recordedAtDay: day,
      streakBias: streakBiasSnapshot,
    });

    setCompletedRounds((prev) => {
      const filtered = prev.filter((r) => r.roundIndex !== comparison.roundIndex);
      return [...filtered, comparison].sort((a, b) => a.roundIndex - b.roundIndex);
    });
    setStep('ROUND_RESULT');
  };

  const handleAdvanceAfterRound = () => {
    if (roundIdx + 1 < RIVAL_BALANCE.roundsPerMatch) {
      setRoundIdx((i) => i + 1);
      setStep('PLAY_ROUND');
    } else {
      const finalized = recordRivalMatchResult({
        rounds: completedRounds,
        style: rivalStyle,
        isSeasonMatch: rivalState.seasonActive,
      });
      setLatestRecord(finalized);
      setStep('MATCH_SUMMARY');
    }
  };

  const styleMeta = RIVAL_PROFILE_META[rivalStyle];
  const latestRound = completedRounds.find((r) => r.roundIndex === roundIdx) ?? null;
  const jarotAtmosphereLine = composeJarotAtmosphereReaction({
    ambienceScore,
    gangWarmth: getTotalGangWarmth(neighborhoodWarmth),
    etalaseCount,
  });

  const handleCloseAfterSummary = () => {
    const didTrigger = triggerJarotArcIfPending();
    if (didTrigger) {
      onClose();
      return;
    }
    onClose();
  };

  // Preview outcome safely before committing when still on briefing/round view
  const previewEval =
    latestRecord ??
    (step === 'MATCH_SUMMARY'
      ? evaluateRivalMatchOutcome({
          stateBefore: rivalState,
          rounds: completedRounds,
          style: rivalStyle,
          day,
          seed,
          isSeasonMatch: rivalState.seasonActive,
        }).record
      : null);

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-label="Lomba Servis Bang Jarot"
          className="w-full max-w-3xl max-h-[90vh] flex flex-col retro-panel rounded-xl border-2 border-[#F5A623] bg-[#0F1423] shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#EAE4D3]/15 shrink-0">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#F5A623] flex items-center gap-2 font-pixel-heading">
                <Swords className="w-5 h-5 text-[#4EF0D0]" aria-hidden="true" />
                Lomba Servis · Bengkel Seberang (Bang Jarot)
              </h2>
              <p className="text-xs text-[#EAE4D3]/75 mt-0.5 font-mono">
                3 ronde seed identik · Tanpa risiko uang, stok, atau reputasi
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Lomba Servis"
              className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#F5A623] text-[#EAE4D3]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {step === 'BRIEFING' && (
              <>
                {/* Status Banner */}
                <div className="rounded-lg border border-[#4EF0D0]/35 bg-[#152036] p-3.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-mono text-[#4EF0D0] font-bold flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Gaya Bang Jarot Malam Ini: {styleMeta.label}</span>
                      </div>
                      <p className="text-xs text-[#EAE4D3]/80 mt-0.5">{styleMeta.shortDesc}</p>
                    </div>
                    <div className="text-right text-xs font-mono">
                      <div className="text-[#F5A623] font-bold">
                        Rekor: {rivalState.matchesWon}M - {rivalState.matchesLost}K
                      </div>
                      <div className="text-[11px] text-[#EAE4D3]/65">
                        Piala Gang: {rivalState.trophiesUnlocked.length}
                      </div>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#EAE4D3]/75 italic border-t border-[#EAE4D3]/10 pt-1.5">
                    {jarotAtmosphereLine}
                  </p>
                </div>

                {/* Saran dari Jarot aktif */}
                {activeTrialValid && (
                  <div className="rounded-lg border border-[#F5A623]/45 bg-[#261D0E] px-3.5 py-2.5 text-xs font-mono text-[#EAE4D3]">
                    <div className="font-bold text-[#F5A623] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Teknik Uji Coba Aktif hingga Hari {rivalState.trialTechniqueExpiresDay}: {JAROT_TRIAL_TECHNIQUE_INFO.name}</span>
                    </div>
                    <p className="text-[11px] text-[#EAE4D3]/80 mt-0.5">
                      {JAROT_TRIAL_TECHNIQUE_INFO.description}
                    </p>
                  </div>
                )}

                {/* Musim Rivalitas (5 Lomba) */}
                <div className="rounded-lg border border-[#EAE4D3]/15 bg-[#161D2F] p-3.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-mono font-bold text-[#EAE4D3] flex items-center gap-1.5">
                      <Trophy className="w-4 h-4 text-[#F5A623]" aria-hidden="true" />
                      <span>Musim Rivalitas (5 Lomba Beruntun)</span>
                    </div>
                    <span className="text-[11px] font-mono text-[#4EF0D0]">
                      Gelar Tertinggi: {RIVAL_SEASON_TITLE_LABELS[rivalState.seasonTitle]}
                    </span>
                  </div>
                  {rivalState.seasonActive ? (
                    <div className="text-xs font-mono text-[#EAE4D3]/85 flex flex-wrap items-center justify-between gap-2">
                      <span>
                        Kemajuan Musim: Ronde Lomba{' '}
                        <strong className="text-[#4EF0D0]">
                          {rivalState.seasonMatchesPlayed}/{RIVAL_BALANCE.seasonTargetMatches}
                        </strong>{' '}
                        · Menang: <strong className="text-[#F5A623]">{rivalState.seasonWins}</strong>
                      </span>
                      <span className="text-[11px] text-[#EAE4D3]/65">
                        Boleh dilanjutkan hari kapan saja tanpa kedaluwarsa.
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                      <span className="text-[#EAE4D3]/70">
                        Mulai rangkaian 5 lomba kapan pun untuk mengincar gelar Penantang / Setara / Tak Tertandingi.
                      </span>
                      <button
                        type="button"
                        onClick={() => startRivalrySeason()}
                        className="px-3 py-1.5 rounded bg-[#4EF0D0]/20 border border-[#4EF0D0]/60 text-[#4EF0D0] hover:bg-[#4EF0D0]/30 font-bold text-xs"
                      >
                        Mulai Musim Rivalitas
                      </button>
                    </div>
                  )}
                </div>

                {/* Transparansi Bobot Skor + Jadwal 3 Ronde */}
                <div className="rounded-lg border border-[#EAE4D3]/15 bg-[#121828] p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <span className="font-bold text-[#F5A623]">Bobot Penilaian Lomba (Terbuka):</span>
                    <span className="text-[#4EF0D0]">
                      65% Kualitas (Q) · 25% Kecepatan · 10% Kerapihan
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {roundSpecs.map((rs) => {
                      const def = getMiniGameDefinition(rs.moduleType);
                      const dev = DEVICES[rs.deviceId];
                      return (
                        <div
                          key={rs.roundIndex}
                          className="rounded border border-[#EAE4D3]/15 bg-[#0F1423] p-2.5 text-xs font-mono space-y-1"
                        >
                          <div className="text-[#F5A623] font-bold">
                            Ronde {rs.roundIndex + 1} · Lv.{rs.difficulty}
                          </div>
                          <div className="text-[#EAE4D3] font-semibold truncate">
                            {def?.displayName ?? rs.moduleType}
                          </div>
                          <div className="text-[11px] text-[#EAE4D3]/65 truncate">
                            {dev?.name ?? rs.deviceId} ({rs.variant})
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Action Start */}
                <div className="rounded-lg border border-[#EAE4D3]/15 bg-[#161D2F] p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs font-mono text-[#EAE4D3]/85 max-w-md">
                    {availability.available ? (
                      <span>
                        <Ghost className="w-3.5 h-3.5 inline mr-1 text-[#4EF0D0]" aria-hidden="true" />
                        Kursor hantu Bang Jarot akan bergerak langsung di atas papan PCB sebagai pembanding kecepatan nyata!
                      </span>
                    ) : (
                      <span className="text-[#F5A623]">{availability.reason}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={!availability.available}
                    onClick={() => {
                      setRoundIdx(0);
                      setCompletedRounds([]);
                      setLatestRecord(null);
                      setStep('PLAY_ROUND');
                    }}
                    className={`min-h-[40px] px-4 py-2 rounded-lg font-bold text-xs inline-flex items-center gap-2 transition-colors ${
                      availability.available
                        ? 'bg-[#F5A623] text-[#0F1423] hover:bg-[#ffc057]'
                        : 'bg-[#262E45] text-[#EAE4D3]/45 cursor-not-allowed'
                    }`}
                  >
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>Mulai Lomba 3 Ronde</span>
                  </button>
                </div>

                {/* Riwayat Lomba Terakhir */}
                {rivalState.matchHistory.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-mono text-[#EAE4D3]/70 font-bold">
                      Catatan 3 Pertandingan Terakhir:
                    </div>
                    <div className="space-y-1">
                      {rivalState.matchHistory.slice(0, 3).map((rec) => (
                        <div
                          key={rec.id}
                          className="rounded border border-[#EAE4D3]/15 bg-[#121828] px-3 py-1.5 text-[11px] font-mono flex flex-wrap items-center justify-between gap-2"
                        >
                          <span>
                            Hari {rec.day} · {RIVAL_PROFILE_META[rec.rivalStyle].label}
                          </span>
                          <span
                            className={
                              rec.overallWinner === 'PLAYER'
                                ? 'text-[#4EF0D0] font-bold'
                                : rec.overallWinner === 'RIVAL'
                                  ? 'text-[#F5A623] font-bold'
                                  : 'text-[#EAE4D3]'
                            }
                          >
                            {rec.overallWinner === 'PLAYER'
                              ? `Menang ${rec.playerWins}-${rec.rivalWins}`
                              : rec.overallWinner === 'RIVAL'
                                ? `Bang Jarot ${rec.rivalWins}-${rec.playerWins}`
                                : `Seri ${rec.playerWins}-${rec.rivalWins}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {step === 'ROUND_RESULT' && latestRound && (
              <div className="space-y-4" aria-live="polite">
                <div className="text-center space-y-1">
                  <div className="text-xs font-mono text-[#4EF0D0]">
                    Hasil Ronde {roundIdx + 1} dari {RIVAL_BALANCE.roundsPerMatch}
                  </div>
                  <h3 className="text-lg font-bold text-[#F5A623] font-pixel-heading">
                    {latestRound.winner === 'PLAYER'
                      ? 'Ronde Milik Kamu!'
                      : latestRound.winner === 'RIVAL'
                        ? 'Bang Jarot Lebih Gesit di Ronde Ini'
                        : 'Seri Tipis Seujung Timah!'}
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                  <div className="rounded-lg border border-[#4EF0D0]/50 bg-[#122634] p-3.5 space-y-1.5">
                    <div className="font-bold text-[#4EF0D0]">Meja Kamu</div>
                    <div>Kualitas (Q): <strong>{latestRound.playerQ}</strong></div>
                    <div>Waktu: <strong>{latestRound.playerDurationSec.toFixed(1)}s</strong></div>
                    <div>Kerapihan: <strong>{latestRound.playerCleanliness}%</strong></div>
                    <div className="pt-1 border-t border-[#EAE4D3]/15 text-sm text-[#4EF0D0]">
                      Skor Ronde: <strong>{latestRound.playerScore.toFixed(1)}</strong>
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#F5A623]/50 bg-[#251C12] p-3.5 space-y-1.5">
                    <div className="font-bold text-[#F5A623]">Bang Jarot ({styleMeta.label})</div>
                    <div>Kualitas (Q): <strong>{latestRound.rivalQ}</strong></div>
                    <div>Waktu: <strong>{latestRound.rivalDurationSec.toFixed(1)}s</strong></div>
                    <div>Kerapihan: <strong>{latestRound.rivalCleanliness}%</strong></div>
                    <div className="pt-1 border-t border-[#EAE4D3]/15 text-sm text-[#F5A623]">
                      Skor Ronde: <strong>{latestRound.rivalScore.toFixed(1)}</strong>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-[#EAE4D3]/15 bg-[#161D2F] p-3 text-xs text-[#EAE4D3]/85 italic">
                  {latestRound.winner === 'PLAYER'
                    ? '"Waduh, rapih betul solderanmu! Sebentar, saya lap kacamata dulu untuk ronde berikut."'
                    : '"Jangan terburu-buru, tanganku kebetulan lagi lemas setelah ngopi dua gelas. Ayo lanjut!"'}
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleAdvanceAfterRound}
                    className="min-h-[40px] px-4 py-2 rounded-lg bg-[#4EF0D0] text-[#0F1423] font-bold text-xs hover:bg-[#6ef5da]"
                  >
                    {roundIdx + 1 < RIVAL_BALANCE.roundsPerMatch
                      ? `Masuk Ronde ${roundIdx + 2}`
                      : 'Lihat Ringkasan Akhir Lomba'}
                  </button>
                </div>
              </div>
            )}

            {step === 'MATCH_SUMMARY' && previewEval && (
              <div className="space-y-4" aria-live="polite">
                <div className="rounded-xl border-2 border-[#F5A623]/60 bg-[#1B1726] p-4 text-center space-y-1.5">
                  <Award className="w-8 h-8 text-[#F5A623] mx-auto" aria-hidden="true" />
                  <h3 className="text-xl font-bold text-[#F5A623] font-pixel-heading">
                    {previewEval.overallWinner === 'PLAYER'
                      ? `Kamu Menang ${previewEval.playerWins} - ${previewEval.rivalWins}!`
                      : previewEval.overallWinner === 'RIVAL'
                        ? `Bang Jarot Unggul ${previewEval.rivalWins} - ${previewEval.playerWins}`
                        : `Hasil Imbang ${previewEval.playerWins} - ${previewEval.rivalWins}!`}
                  </h3>
                  <p className="text-xs text-[#EAE4D3]/85 max-w-lg mx-auto">
                    {previewEval.overallWinner === 'PLAYER'
                      ? '"Hormat buat meja seberang! Piala gang ini pantas nangkring di rakmu — besok malam saya balas dengan variasi lebih gila."'
                      : '"Menang tipis doang kok, ini catatan kecil cara pegang solder biar ronde besok kamu yang balik unggul!"'}
                  </p>
                </div>

                <div className="rounded-lg border border-[#4EF0D0]/40 bg-[#12262D] p-3.5 text-xs font-mono space-y-1">
                  <div className="font-bold text-[#4EF0D0]">Hadiah &amp; Catatan Bengkel (Tanpa Risiko):</div>
                  <div className="text-[#EAE4D3]">{previewEval.rewardLabel}</div>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleCloseAfterSummary}
                    className="min-h-[40px] px-4 py-2 rounded-lg bg-[#4EF0D0] text-[#0F1423] font-bold text-xs"
                  >
                    Tutup &amp; Lanjutkan Bengkel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Peluncur MiniGameShell nyata untuk ronde aktif dengan Hantu Bang Jarot */}
      {step === 'PLAY_ROUND' && currentDef && activeRepairModule && (
        <MiniGameShell
          key={`rival_shell_${roundIdx}_${currentRoundSpec.seed}`}
          definition={currentDef}
          module={activeRepairModule}
          isPractice={true}
          ghostEligible={false}
          externalGhostReplay={currentRoundGhostData?.ghost ?? null}
          externalGhostLabel="Bang Jarot"
          onComplete={handleRoundCompleted}
          onClose={() => {
            if (step === 'PLAY_ROUND') {
              setStep('BRIEFING');
            }
          }}
        />
      )}
    </>
  );
}
