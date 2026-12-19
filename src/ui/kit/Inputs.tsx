import type { KeyboardEvent, ReactNode } from 'react';
import { Minus, Plus } from 'lucide-react';
import { UI_SEMANTIC_TOKENS } from '../tokens';

export interface ToggleProps {
  label: string;
  description?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (next: boolean) => void;
  className?: string;
}

/**
 * Sakelar aksesibel dengan status teks [✓]/[○] sehingga tidak mengandalkan warna saja.
 */
export function Toggle({
  label,
  description,
  checked,
  disabled = false,
  onChange,
  className = '',
}: ToggleProps) {
  return (
    <div className={`flex items-center justify-between gap-3 ${className}`.trim()}>
      <div className="min-w-0">
        <div className="ms-text-body font-bold ms-text-cream">{label}</div>
        {description && <p className="ms-text-caption ms-text-secondary mt-0.5">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`ms-btn shrink-0 ${checked ? 'ms-tone-success' : 'ms-btn-ghost'}`}
      >
        <span aria-hidden="true">
          {checked ? UI_SEMANTIC_TOKENS.success.symbol : UI_SEMANTIC_TOKENS.disabled.symbol}
        </span>
        <span>{checked ? 'Aktif' : 'Mati'}</span>
      </button>
    </div>
  );
}

export interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  valueDisplay?: string;
  disabled?: boolean;
  onChange: (next: number) => void;
  className?: string;
}

/**
 * Penggeser nilai numerik dengan tombol langkah -/+ ramah keyboard dan target >= 32 px.
 */
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  valueDisplay,
  disabled = false,
  onChange,
  className = '',
}: SliderProps) {
  const clampVal = (v: number) =>
    Math.max(min, Math.min(max, Math.round(v * 1000) / 1000));

  return (
    <div className={`space-y-1.5 ${className}`.trim()}>
      <div className="flex items-center justify-between gap-2">
        <label className="ms-text-body font-bold ms-text-cream">{label}</label>
        <span className="ms-text-caption font-mono ms-text-cyan font-bold">
          {valueDisplay ?? String(value)}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`Kurangi ${label}`}
          disabled={disabled || value <= min}
          onClick={() => onChange(clampVal(value - step))}
          className="ms-btn ms-btn-icon"
        >
          <Minus className="w-4 h-4" aria-hidden="true" />
        </button>
        <input
          type="range"
          aria-label={label}
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(clampVal(Number(e.target.value)))}
          className="flex-1 min-w-0 ms-touch-target accent-current ms-text-amber cursor-pointer"
        />
        <button
          type="button"
          aria-label={`Tambah ${label}`}
          disabled={disabled || value >= max}
          onClick={() => onChange(clampVal(value + step))}
          className="ms-btn ms-btn-icon"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  icon?: ReactNode;
  badgeText?: string;
  hasDot?: boolean;
  disabled?: boolean;
}

export interface TabProps<T extends string = string> {
  items: readonly TabItem<T>[];
  activeId: T;
  ariaLabel: string;
  onSelect: (id: T) => void;
  className?: string;
}

/**
 * Daftar tab dengan navigasi keyboard Panah Kiri/Kanan/Home/End penuh.
 */
export function Tab<T extends string = string>({
  items,
  activeId,
  ariaLabel,
  onSelect,
  className = '',
}: TabProps<T>) {
  const enabledItems = items.filter((it) => !it.disabled);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (enabledItems.length === 0) return;
    const idx = enabledItems.findIndex((it) => it.id === activeId);
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = enabledItems[(idx + 1) % enabledItems.length];
      onSelect(next.id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = enabledItems[(idx - 1 + enabledItems.length) % enabledItems.length];
      onSelect(next.id);
    } else if (e.key === 'Home') {
      e.preventDefault();
      onSelect(enabledItems[0].id);
    } else if (e.key === 'End') {
      e.preventDefault();
      onSelect(enabledItems[enabledItems.length - 1].id);
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={`ms-tab-list ${className}`.trim()}
    >
      {items.map((it) => {
        const selected = it.id === activeId;
        return (
          <button
            key={it.id}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            disabled={it.disabled}
            onClick={() => onSelect(it.id)}
            className="ms-tab-btn ms-touch-target"
          >
            {it.icon}
            <span>{it.label}</span>
            {it.badgeText && <span className="ms-badge ms-tone-info">{it.badgeText}</span>}
            {it.hasDot && (
              <span className="ms-text-amber font-mono" aria-label="Catatan baru">
                •
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export interface ListItemProps {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

export function ListItem({
  title,
  subtitle,
  leading,
  trailing,
  active = false,
  disabled = false,
  onClick,
  className = '',
}: ListItemProps) {
  const inner = (
    <>
      <div className="flex items-center gap-3 min-w-0">
        {leading && <span className="shrink-0">{leading}</span>}
        <div className="min-w-0">
          <div className="ms-text-body font-bold ms-text-cream">{title}</div>
          {subtitle && <div className="ms-text-caption ms-text-secondary">{subtitle}</div>}
        </div>
      </div>
      {trailing && <div className="shrink-0 flex items-center gap-2">{trailing}</div>}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={`ms-list-item ${active ? 'ms-list-item-active' : ''} ${className}`.trim()}
      >
        {inner}
      </button>
    );
  }

  return (
    <div className={`ms-list-item ${active ? 'ms-list-item-active' : ''} ${className}`.trim()}>
      {inner}
    </div>
  );
}

export interface CardProps {
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  footer?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Card({ title, subtitle, badge, footer, className = '', children }: CardProps) {
  return (
    <article className={`ms-panel flex flex-col gap-3 ${className}`.trim()}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="ms-text-subtitle font-bold ms-text-cream">{title}</h4>
          {subtitle && <p className="ms-text-caption ms-text-secondary mt-0.5">{subtitle}</p>}
        </div>
        {badge && <div className="shrink-0">{badge}</div>}
      </div>
      <div className="ms-text-body ms-text-cream flex-1">{children}</div>
      {footer && <footer className="pt-2 border-t border-current/15">{footer}</footer>}
    </article>
  );
}

export interface DialogBoxProps {
  speaker: string;
  role?: string;
  portrait?: ReactNode;
  text: string;
  actions?: ReactNode;
  className?: string;
}

/**
 * Kotak dialog terstandar kit UI dengan penamaan pembicara, potret opsional, dan aksi jelas.
 */
export function DialogBox({
  speaker,
  role,
  portrait,
  text,
  actions,
  className = '',
}: DialogBoxProps) {
  return (
    <section
      aria-label={`Dialog ${speaker}`}
      className={`ms-9slice-panel ms-9slice-elevated flex flex-col sm:flex-row gap-3 ${className}`.trim()}
    >
      {portrait && <div className="shrink-0">{portrait}</div>}
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="ms-text-subtitle font-pixel-heading font-bold ms-text-amber">
            {speaker}
          </span>
          {role && <span className="ms-text-caption font-mono ms-text-cyan">{role}</span>}
        </div>
        <p className="ms-text-body ms-text-cream leading-relaxed">{text}</p>
        {actions && <div className="pt-1 flex flex-wrap gap-2">{actions}</div>}
      </div>
    </section>
  );
}
