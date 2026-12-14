import { useEffect, useRef, useState } from 'react';
import { CAT_BAUT_SPRITE } from '../../art/sprites/catSprites';
import { getCatSpriteFrameIndex, getCatStateDuration } from '../../engine/CatEngine';
import { useGameStore } from '../../store/useGameStore';
import { SpriteIcon } from './SpriteIcon';

interface CatBautWidgetProps {
  area: 'COUNTER' | 'WORKBENCH';
}

export function CatBautWidget({ area }: CatBautWidgetProps) {
  const ownedUpgrades = useGameStore((s) => s.ownedUpgrades);
  const catState = useGameStore((s) => s.catState);
  const weather = useGameStore((s) => s.weather);
  const blackoutActive = useGameStore((s) => s.blackoutState.active);
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  const nightSubState = useGameStore((s) => s.nightSubState);
  const petCat = useGameStore((s) => s.petCat);
  const advanceCatBehavior = useGameStore((s) => s.advanceCatBehavior);

  const [animTick, setAnimTick] = useState(0);
  const [heartVisible, setHeartVisible] = useState(false);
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

  return (
    <div className="relative inline-flex flex-col items-center pointer-events-auto">
      {bubbleLine && nightSubState !== 'STORY_SCENE' && (
        <div
          role="status"
          aria-live="polite"
          className="mb-1.5 max-w-[210px] rounded-lg border border-[#F5A623]/70 bg-[#0F1423]/95 px-2.5 py-1.5 text-[11px] font-mono leading-snug text-[#EAE4D3] shadow-lg animate-pop-in"
        >
          {bubbleLine}
        </div>
      )}

      <button
        type="button"
        onClick={handlePet}
        aria-label={`Usap kucing Baut (status: ${catState.state})`}
        title="Klik untuk mengusap Baut (+3 Fokus, maks 1x/malam)"
        className={`relative rounded-xl border-2 px-2 py-1 flex items-center gap-2 transition-colors min-w-[44px] min-h-[44px] ${
          blackoutActive
            ? 'border-[#F5A623]/60 bg-[#080B14]/90 z-[65]'
            : 'border-[#F5A623]/45 bg-[#0F1423]/85 hover:border-[#4EF0D0]'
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
  );
}
