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
      <div className="px-2.5 py-1 rounded bg-[#4EF0D0]/15 border border-[#4EF0D0]/40 text-xs font-mono text-[#4EF0D0] flex items-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5" />
        <span>{ID_STRINGS.focus.zenLabel}</span>
      </div>
    );
  }

  const roundedFocus = Math.round(focus);
  const barColor =
    roundedFocus < FOCUS_BALANCE.jitterThreshold
      ? 'bg-[#E05A47]'
      : roundedFocus >= FOCUS_BALANCE.highFocusThreshold
        ? 'bg-[#4EF0D0]'
        : 'bg-[#F5A623]';

  const hasFreeTubruk = stats.freeCoffeesPerNight > 0 && !freeCoffeeUsedTonight;

  return (
    <div className="flex items-center gap-1.5 bg-[#1A3B3A]/75 border border-[#28365C] rounded-lg px-2 py-1 shadow-[2px_2px_0_#080B14] shrink-0">
      <SpriteIcon
        sprite={ICON_FOCUS_SPRITE}
        scale={1}
        variant={roundedFocus < FOCUS_BALANCE.jitterThreshold ? 'low_focus' : 'default'}
      />
      <div className="w-16 xl:w-20">
        <div className="flex justify-between text-[10px] font-mono leading-none mb-1">
          <span className="text-[#EAE4D3]/75">
            {ID_STRINGS.focus.label}
            {coffeeBuffDaysRemaining > 0 ? ' ☕' : ''}
          </span>
          <span
            className={
              roundedFocus < FOCUS_BALANCE.jitterThreshold
                ? 'text-[#E05A47] font-bold'
                : roundedFocus >= FOCUS_BALANCE.highFocusThreshold
                  ? 'text-[#4EF0D0] font-bold'
                  : 'text-[#F5A623] font-bold'
            }
          >
            {roundedFocus}%
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#0F1423] overflow-hidden">
          <div
            className={`h-full transition-all duration-150 ${barColor}`}
            style={{ width: `${roundedFocus}%` }}
          />
        </div>
      </div>

      <button
        type="button"
        disabled={money < FOCUS_BALANCE.teaCost || roundedFocus >= 100}
        onClick={() => drinkBeverage('TEA')}
        title={`${ID_STRINGS.focus.teaButton} (${formatRupiah(FOCUS_BALANCE.teaCost)})`}
        className="px-1.5 py-1 min-h-[28px] rounded bg-[#0F1423] border border-[#4EF0D0]/40 text-[11px] font-mono text-[#4EF0D0] hover:bg-[#1E5631] disabled:opacity-40 inline-flex items-center gap-1"
      >
        <CupSoda className="w-3 h-3" />
        <span>Teh</span>
      </button>

      {hasFreeTubruk ? (
        <button
          type="button"
          disabled={roundedFocus >= 100}
          onClick={() => drinkBeverage('FREE_TUBRUK')}
          title={ID_STRINGS.focus.freeTubrukButton}
          className="px-1.5 py-1 min-h-[28px] rounded bg-[#F5A623] text-[#0F1423] text-[11px] font-mono font-bold hover:brightness-110 disabled:opacity-40 inline-flex items-center gap-1"
        >
          <Coffee className="w-3 h-3" />
          <span>Tubruk</span>
        </button>
      ) : (
        <button
          type="button"
          disabled={money < FOCUS_BALANCE.coffeeCost || roundedFocus >= 100}
          onClick={() => drinkBeverage('COFFEE')}
          title={`${ID_STRINGS.focus.coffeeButton} (${formatRupiah(FOCUS_BALANCE.coffeeCost)})`}
          className="px-1.5 py-1 min-h-[28px] rounded bg-[#0F1423] border border-[#F5A623]/50 text-[11px] font-mono text-[#F5A623] hover:bg-[#3D2E15] disabled:opacity-40 inline-flex items-center gap-1"
        >
          <Coffee className="w-3 h-3" />
          <span>Kopi</span>
        </button>
      )}
    </div>
  );
}
