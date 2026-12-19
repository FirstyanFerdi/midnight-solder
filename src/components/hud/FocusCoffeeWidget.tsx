import { Coffee, CupSoda, Sparkles } from 'lucide-react';
import { ICON_FOCUS_SPRITE } from '../../art/sprites/foundationSprites';
import { FOCUS_BALANCE } from '../../data/balance';
import { getEffectiveStats } from '../../engine/UpgradeEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { formatRupiah } from '../../utils/format';
import { SpriteIcon } from '../common/SpriteIcon';

export function FocusCoffeeWidget() {
  const focus = useGameStore((s) => s.focus);
  const money = useGameStore((s) => s.money);
  const ownedUpgrades = useGameStore((s) => s.ownedUpgrades);
  const coffeeBuffDaysRemaining = useGameStore((s) => s.coffeeBuffDaysRemaining);
  const freeCoffeeUsedTonight = useGameStore((s) => s.freeCoffeeUsedTonight);
  const zenMode = useGameStore((s) => s.settings.zenMode);
  const drinkBeverage = useGameStore((s) => s.drinkBeverage);

  const stats = getEffectiveStats(ownedUpgrades, coffeeBuffDaysRemaining);

  if (zenMode) {
    return (
      <div className="px-3 py-1.5 rounded-lg ms-tone-info border ms-text-caption font-mono inline-flex items-center gap-1.5">
        <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{ID_STRINGS.focus.zenLabel}</span>
      </div>
    );
  }

  const roundedFocus = Math.round(focus);
  const toneVar =
    roundedFocus < FOCUS_BALANCE.jitterThreshold
      ? 'var(--ms-coral)'
      : roundedFocus >= FOCUS_BALANCE.highFocusThreshold
        ? 'var(--ms-cyan)'
        : 'var(--ms-amber)';

  const hasFreeTubruk = stats.freeCoffeesPerNight > 0 && !freeCoffeeUsedTonight;

  return (
    <div className="flex items-center gap-2 rounded-lg border px-2.5 py-1 shrink-0 bg-[#1A3B3A]/75 border-[#28365C] shadow-[2px_2px_0_#080B14]">
      <SpriteIcon
        sprite={ICON_FOCUS_SPRITE}
        scale={1}
        variant={roundedFocus < FOCUS_BALANCE.jitterThreshold ? 'low_focus' : 'default'}
      />
      <div className="w-20">
        <div className="flex justify-between ms-text-caption font-mono leading-none mb-1">
          <span className="ms-text-secondary">
            {ID_STRINGS.focus.label}
            {coffeeBuffDaysRemaining > 0 ? ' ☕' : ''}
          </span>
          <span className="font-bold" style={{ color: toneVar }}>
            {roundedFocus}%
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-[#0F1423] overflow-hidden">
          <div
            className="h-full transition-all duration-150"
            style={{ width: `${roundedFocus}%`, backgroundColor: toneVar }}
          />
        </div>
      </div>

      <button
        type="button"
        disabled={money < FOCUS_BALANCE.teaCost || roundedFocus >= 100}
        onClick={() => drinkBeverage('TEA')}
        title={`${ID_STRINGS.focus.teaButton} (${formatRupiah(FOCUS_BALANCE.teaCost)})`}
        className="ms-btn ms-btn-ghost ms-text-caption font-mono"
      >
        <CupSoda className="w-3.5 h-3.5 ms-text-cyan" aria-hidden="true" />
        <span>Teh</span>
      </button>

      {hasFreeTubruk ? (
        <button
          type="button"
          disabled={roundedFocus >= 100}
          onClick={() => drinkBeverage('FREE_TUBRUK')}
          title={ID_STRINGS.focus.freeTubrukButton}
          className="ms-btn ms-btn-primary ms-text-caption font-mono"
        >
          <Coffee className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Tubruk</span>
        </button>
      ) : (
        <button
          type="button"
          disabled={money < FOCUS_BALANCE.coffeeCost || roundedFocus >= 100}
          onClick={() => drinkBeverage('COFFEE')}
          title={`${ID_STRINGS.focus.coffeeButton} (${formatRupiah(FOCUS_BALANCE.coffeeCost)})`}
          className="ms-btn ms-btn-secondary ms-text-caption font-mono"
        >
          <Coffee className="w-3.5 h-3.5 ms-text-amber" aria-hidden="true" />
          <span>Kopi</span>
        </button>
      )}
    </div>
  );
}
