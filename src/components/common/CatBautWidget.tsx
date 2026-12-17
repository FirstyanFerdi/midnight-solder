import { useEffect, useRef, useState } from 'react';
import { CAT_BAUT_SPRITE } from '../../art/sprites/catSprites';
import {
  BAUT_COSTUMES,
  BAUT_COSTUMES_BY_ID,
  BAUT_PERSONALITIES,
} from '../../data/bautEvolution';
import { getCatSpriteFrameIndex, getCatStateDuration } from '../../engine/CatEngine';
import { useGameStore } from '../../store/useGameStore';
import { SpriteIcon } from './SpriteIcon';

interface CatBautWidgetProps {
  area: 'COUNTER' | 'WORKBENCH';
}

export function CatBautWidget({ area }: CatBautWidgetProps) {
  const ownedUpgrades = useGameStore((s) => s.ownedUpgrades);
  const catState = useGameStore((s) => s.catState);
  const bautEvolution = useGameStore((s) => s.bautEvolution);
  const day = useGameStore((s) => s.day);
  const weather = useGameStore((s) => s.weather);
  const blackoutActive = useGameStore((s) => s.blackoutState.active);
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  const nightSubState = useGameStore((s) => s.nightSubState);
  const petCat = useGameStore((s) => s.petCat);
  const equipBautCostume = useGameStore((s) => s.equipBautCostume);
  const triggerBautTrick = useGameStore((s) => s.triggerBautTrick);
  const advanceCatBehavior = useGameStore((s) => s.advanceCatBehavior);

  const [animTick, setAnimTick] = useState(0);
  const [heartVisible, setHeartVisible] = useState(false);
  const [costumePickerOpen, setCostumePickerOpen] = useState(false);
  const [bubbleLine, setBubbleLine] = useState<string | null>(null);
  const heartTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (heartTimerRef.current !== null) {
        window.clearTimeout(heartTimerRef.current);
      }
    };
  }, []);

  const hasCat = ownedUpgrades.includes('kucing_baut');
  const shouldRenderHere =
    hasCat && (catState.location === area || area === 'COUNTER' && blackoutActive);

  useEffect(() => {
    if (!shouldRenderHere || reduceMotion) {
      setAnimTick(0);
      return;
    }
    const id = window.setInterval(() => {
      setAnimTick((t) => t + 1);
    }, 520);
    return () => window.clearInterval(id);
  }, [shouldRenderHere, reduceMotion]);

  // Transisi state otomatis sesuai durasi cuaca
  useEffect(() => {
    if (!hasCat) return;
    const durationMs = getCatStateDuration(catState.state, weather) * 1000;
    const id = window.setTimeout(() => {
      const maybeLine = advanceCatBehavior(false);
      if (maybeLine && nightSubState !== 'STORY_SCENE') {
        setBubbleLine(maybeLine);
      }
    }, durationMs);
    return () => window.clearTimeout(id);
  }, [hasCat, catState.state, weather, advanceCatBehavior, nightSubState]);

  useEffect(() => {
    if (!bubbleLine) return;
    const id = window.setTimeout(() => setBubbleLine(null), 5000);
    return () => window.clearTimeout(id);
  }, [bubbleLine]);

  useEffect(() => {
    if (nightSubState === 'STORY_SCENE') {
      setBubbleLine(null);
    }
  }, [nightSubState]);

  if (!shouldRenderHere) return null;

  const frame = getCatSpriteFrameIndex(catState.state, animTick);

  const handlePet = () => {
    const res = petCat();
    if (!reduceMotion) {
      setHeartVisible(true);
      if (heartTimerRef.current !== null) {
      window.clearTimeout(heartTimerRef.current);
    }
    heartTimerRef.current = window.setTimeout(() => {
      heartTimerRef.current = null;
      setHeartVisible(false);
    }, 900);
    }
    if (res.line) {
      setBubbleLine(res.line);
    }
  };

  const personalitySpec = BAUT_PERSONALITIES[bautEvolution.personality];
  const equippedCostume =
    BAUT_COSTUMES_BY_ID[bautEvolution.equippedCostume ?? 'kostum_polos'] ?? BAUT_COSTUMES[0];
  const canTrickTonight = bautEvolution.lastTrickDay < day;

  const handleTrick = () => {
    const res = triggerBautTrick();
    if (res.line) {
      setBubbleLine(res.line);
    }
  };

  return (
    <div className="relative inline-flex flex-col items-end pointer-events-auto">
      {bubbleLine && nightSubState !== 'STORY_SCENE' && (
        <div
          role="status"
          aria-live="polite"
          className="mb-1.5 max-w-[220px] rounded-lg border border-[#F5A623]/70 bg-[#0F1423]/95 px-2.5 py-1.5 text-[11px] font-mono leading-snug text-[#EAE4D3] shadow-lg animate-pop-in"
        >
          {bubbleLine}
        </div>
      )}

      {costumePickerOpen && nightSubState !== 'STORY_SCENE' && (
        <div className="mb-1.5 w-60 rounded-xl border border-[#4EF0D0]/60 bg-[#0F1423]/95 p-2.5 shadow-xl space-y-2 text-[10px] font-mono">
          <div className="flex items-center justify-between text-[#F5A623] font-bold">
            <span>Kostum Baut ({bautEvolution.unlockedCostumes.length}/{BAUT_COSTUMES.length})</span>
            <button
              type="button"
              onClick={() => setCostumePickerOpen(false)}
              className="text-[#EAE4D3]/70 hover:text-[#4EF0D0]"
            >
              Tutup
            </button>
          </div>
          <div className="text-[10px] text-[#4EF0D0]">{personalitySpec.name}</div>
          <div className="max-h-32 overflow-y-auto grid grid-cols-2 gap-1">
            {BAUT_COSTUMES.filter((c) => bautEvolution.unlockedCostumes.includes(c.id)).map((c) => {
              const active = equippedCostume.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    equipBautCostume(c.id);
                    setCostumePickerOpen(false);
                  }}
                  className={`px-1.5 py-1 rounded border text-left truncate ${
                    active
                      ? 'border-[#4EF0D0] bg-[#163638] text-[#4EF0D0] font-bold'
                      : 'border-[#EAE4D3]/20 bg-[#151D31] text-[#EAE4D3]'
                  }`}
                >
                  {c.shortBadge}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex items-end gap-1.5">
        {bautEvolution.kittenPresentTonight && (
          <div
            title="Anak Kucing Kecil berkunjung karena Suasana nyaman & kehangatan gang!"
            aria-label="Anak kucing tamu Kecil menemani Baut"
            className="rounded-lg border border-[#F5A623]/45 bg-[#0F1423]/90 px-1.5 py-1 flex items-center gap-1"
          >
            <SpriteIcon sprite={CAT_BAUT_SPRITE} scale={1} frame={2} />
            <span className="text-[9px] font-mono text-[#F5A623]">Kecil</span>
          </div>
        )}

        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleTrick}
              disabled={!canTrickTonight}
              title={canTrickTonight ? 'Pamer trik imut Baut (1x/malam, +2 Fokus)' : 'Trik malam ini sudah dilakukan'}
              className="px-2 py-0.5 rounded bg-[#161D2F] border border-[#EAE4D3]/20 hover:border-[#F5A623] text-[10px] font-mono text-[#F5A623] disabled:opacity-45"
            >
              Trik
            </button>
            <button
              type="button"
              onClick={() => setCostumePickerOpen((v) => !v)}
              title="Ganti kostum dan lihat kepribadian Baut"
              className="px-2 py-0.5 rounded bg-[#161D2F] border border-[#4EF0D0]/35 hover:border-[#4EF0D0] text-[10px] font-mono text-[#4EF0D0]"
            >
              {equippedCostume.shortBadge}
            </button>
          </div>

          <button
            type="button"
            onClick={handlePet}
            aria-label={`Usap kucing Baut (status: ${catState.state}, kepribadian: ${personalitySpec.name})`}
            title="Klik untuk mengusap Baut (+3 Fokus, maks 1x/malam)"
            style={{ borderColor: equippedCostume.accentHex }}
            className={`relative rounded-xl border-2 px-2 py-1 flex items-center gap-2 transition-colors min-w-[44px] min-h-[44px] ${
              blackoutActive
                ? 'bg-[#080B14]/90 z-[65]'
                : 'bg-[#0F1423]/85 hover:brightness-110'
            }`}
          >
            <SpriteIcon
              sprite={CAT_BAUT_SPRITE}
              scale={2}
              frame={frame}
              variant={blackoutActive ? 'blackout' : 'default'}
            />
            <div className="text-left text-[10px] font-mono leading-tight pr-1">
              <div className="text-[#F5A623] font-bold flex items-center gap-1">
                <span>Baut</span>
                {heartVisible && <span className="text-[#E05A47]">♥</span>}
              </div>
              <div className="text-[#4EF0D0]">{catState.state}</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
