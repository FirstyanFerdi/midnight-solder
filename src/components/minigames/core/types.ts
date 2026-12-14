import type { ComponentType } from 'react';
import type {
  ColorBlindMode,
  MiniGameResult,
  MiniGameType,
  ModuleSpec,
  RepairModule,
  WorkbenchTool,
} from '../../../types/game';
import type { InputAdapterHandle } from './InputAdapter';

export interface MiniGameVariantMeta {
  id: string;
  label: string;
  minDifficulty: 1 | 2 | 3;
  description: string;
}

export interface MiniGameRenderProps<TInstance = unknown> {
  module: RepairModule;
  spec: ModuleSpec;
  instance: TInstance;
  orderSeedOffset: number;
  assistMode: boolean;
  zenMode: boolean;
  reduceMotion: boolean;
  toggleHoldMode: boolean;
  snapRouting: boolean;
  colorMode: ColorBlindMode;
  captionsEnabled: boolean;
  isPaused: boolean;
  isPractice: boolean;
  resetNonce: number;
  inputAdapter: InputAdapterHandle;
  onProgress: (
    progressRatio: number,
    statusText?: string,
    tone?: 'normal' | 'good' | 'warn' | 'bad'
  ) => void;
  onCaption: (caption: string) => void;
  onComplete: (result: MiniGameResult, storeCommit?: () => void) => void;
  onSoftFail?: (hintText: string) => void;
  onRequestClose: () => void;
}

export interface MiniGameDefinition<TInstance = unknown, TRawInput = unknown> {
  id: MiniGameType;
  displayName: string;
  shortHint: string;
  requiredTool: WorkbenchTool;
  needsDiagnosisFirst: boolean;
  difficultyRange: readonly [1, 2 | 3];
  variants: readonly MiniGameVariantMeta[];
  assistOptions: readonly string[];
  tutorialSteps: readonly string[];
  captionAriaText: string;
  requiredTools: readonly WorkbenchTool[];
  estimatedSeconds: number;
  minDayUnlock: number;
  canUseInPractice: boolean;
  canSkip: boolean;
  generate: (spec: ModuleSpec, rng: () => number) => TInstance;
  computeAccuracy: (raw: TRawInput) => number;
  Component: ComponentType<MiniGameRenderProps<TInstance>>;
}

/**
 * Definisi mini-game terhapus parameter generiknya untuk dipakai di Registry,
 * MiniGameShell, dan Ruang Latihan tanpa `any`.
 */
export type AnyMiniGameDefinition = MiniGameDefinition<unknown, never>;
