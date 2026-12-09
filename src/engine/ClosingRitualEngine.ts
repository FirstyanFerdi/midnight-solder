import { CLOSING_RITUAL_BALANCE } from '../data/balance';
import { CLOSING_LINES } from '../data/closingLines';
import { ClosingLineCategory, ClosingLineSpec, WeatherType } from '../types/game';
import { createSeededRng } from '../utils/rng';

export interface SelectClosingLineInput {
  weather: WeatherType;
  isWeekendRush: boolean;
  hasHeirloomShowcase: boolean;
  repairsCompleted: number;
  masterworksToday: number;
  lastClosingLines: readonly string[];
  seed: number;
  day: number;
}

export function selectClosingLine(input: SelectClosingLineInput): ClosingLineSpec {
  const recentSet = new Set(
    input.lastClosingLines.slice(-CLOSING_RITUAL_BALANCE.noRepeatWindow)
  );

  const preferredCategories: ClosingLineCategory[] = [];
  if (input.hasHeirloomShowcase) preferredCategories.push('HEIRLOOM');
  if (input.weather === 'THUNDERSTORM') preferredCategories.push('THUNDER');
  if (input.isWeekendRush) preferredCategories.push('BUSY_WEEKEND');
  if (input.masterworksToday >= 1 || input.repairsCompleted >= 3) {
    preferredCategories.push('GOOD_NIGHT');
  }
  if (input.weather === 'DRIZZLE' || input.weather === 'HEAVY_RAIN') {
    preferredCategories.push('RAIN');
  }
  preferredCategories.push('CALM');

  const rng = createSeededRng(input.seed + input.day * 313 + input.lastClosingLines.length * 17);

  for (const cat of preferredCategories) {
    const pool = CLOSING_LINES.filter((l) => l.category === cat && !recentSet.has(l.id));
    if (pool.length > 0) {
      return pool[Math.floor(rng() * pool.length)] ?? pool[0];
    }
  }

  const anyFresh = CLOSING_LINES.filter((l) => !recentSet.has(l.id));
  if (anyFresh.length > 0) {
    return anyFresh[Math.floor(rng() * anyFresh.length)] ?? anyFresh[0];
  }

  return CLOSING_LINES[0];
}

export function appendClosingLineHistory(
  lastClosingLines: readonly string[],
  lineId: string
): string[] {
  return [...lastClosingLines, lineId].slice(-12);
}
