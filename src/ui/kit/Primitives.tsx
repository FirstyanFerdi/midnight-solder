import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { UI_SEMANTIC_TOKENS, Z_LAYERS, type SemanticTone } from '../tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  keyHint?: string;
}

/**
 * Tombol seragam dengan target sentuh >= 32 px sesuai kepadatan UI dan dukungan keadaan memuat/nonaktif.
 */
export function Button({
  variant = 'secondary',
  loading = false,
  disabled,
  leftIcon,
  rightIcon,
  keyHint,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const variantClass =
    variant === 'primary'
      ? 'ms-btn-primary'
      : variant === 'danger'
        ? 'ms-btn-danger'
        : variant === 'ghost'
          ? 'ms-btn-ghost'
          : variant === 'icon'
            ? 'ms-btn-icon'
            : 'ms-btn-secondary';

  return (
    <button
      type={type}
      disabled={Boolean(disabled || loading)}
      aria-busy={loading || undefined}
      className={`ms-btn ${variantClass} ${loading ? 'ms-btn-loading' : ''} ${className}`.trim()}
      {...rest}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" /> : leftIcon}
      {children}
      {rightIcon}
      {keyHint && <kbd className="ms-kbd">{keyHint}</kbd>}
    </button>
  );
}

export interface BadgeProps {
  tone?: SemanticTone;
  icon?: ReactNode;
  showSymbol?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Lencana status yang selalu menggabungkan teks/ikon dan tidak bergantung warna semata.
 */
export function Badge({
  tone = 'info',
  icon,
  showSymbol = true,
  className = '',
  children,
}: BadgeProps) {
  const token = UI_SEMANTIC_TOKENS[tone];
  const toneClass = `ms-tone-${tone}`;

  return (
    <span className={`ms-badge ${toneClass} ${className}`.trim()}>
      {icon}
      {showSymbol && <span aria-hidden="true">{token.symbol}</span>}
      <span>{children}</span>
    </span>
  );
}

export interface KeyHintProps {
  keys: string[];
  label: string;
  className?: string;
}

export function KeyHint({ keys, label, className = '' }: KeyHintProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 ms-text-caption ms-text-secondary ${className}`.trim()}>
      <span className="inline-flex items-center gap-1">
        {keys.map((k) => (
          <kbd key={k} className="ms-kbd">
            {k}
          </kbd>
        ))}
      </span>
      <span>{label}</span>
    </span>
  );
}

export interface ProgressBarProps {
  value: number;
  max?: number;
  label: string;
  valueText?: string;
  tone?: SemanticTone;
  striped?: boolean;
  className?: string;
}

/**
 * Bilah progres terukur dengan label angka dan pola tekstur opsional untuk aksesibilitas buta warna.
 */
export function ProgressBar({
  value,
  max = 100,
  label,
  valueText,
  tone = 'info',
  striped = false,
  className = '',
}: ProgressBarProps) {
  const safeMax = Math.max(1, max);
  const clamped = Math.max(0, Math.min(safeMax, value));
  const pct = Math.round((clamped / safeMax) * 100);
  const token = UI_SEMANTIC_TOKENS[tone];

  return (
    <div className={`space-y-1 ${className}`.trim()}>
      <div className="flex items-center justify-between gap-2 ms-text-caption">
        <span className="font-mono font-bold ms-text-cream">{label}</span>
        <span className="font-mono ms-text-secondary">
          {valueText ?? `${clamped}/${safeMax} (${pct}%)`}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        aria-valuetext={valueText ?? `${pct}%`}
        className="ms-progress-track"
      >
        <div
          className={`ms-progress-fill ${striped ? 'ms-progress-pattern' : ''}`.trim()}
          style={{
            width: `${pct}%`,
            backgroundColor: token.accent,
          }}
        />
      </div>
    </div>
  );
}

export interface TooltipProps {
  content: string;
  children: ReactNode;
  className?: string;
}

/**
 * Tooltip responsif hover maupun fokus keyboard tanpa menutupi kontrol pemicu.
 */
export function Tooltip({ content, children, className = '' }: TooltipProps) {
  return (
    <span className={`ms-tooltip-wrap ${className}`.trim()}>
      {children}
      <span
        role="tooltip"
        className="ms-tooltip-bubble"
        style={{ zIndex: Z_LAYERS.tutorialOverlay }}
      >
        {content}
      </span>
    </span>
  );
}
