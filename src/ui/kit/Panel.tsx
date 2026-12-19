import type { ReactNode } from 'react';

export interface PanelProps {
  variant?: 'card' | 'elevated' | 'inset';
  title?: string;
  subtitle?: string;
  headerActions?: ReactNode;
  className?: string;
  children: ReactNode;
}

/**
 * Kontainer panel berbingkai piksel (9-slice via CSS + sudut SVG) berbasis token resmi.
 */
export function Panel({
  variant = 'card',
  title,
  subtitle,
  headerActions,
  className = '',
  children,
}: PanelProps) {
  const variantClass =
    variant === 'elevated'
      ? 'ms-9slice-panel ms-9slice-elevated'
      : variant === 'inset'
        ? 'ms-9slice-panel ms-9slice-inset'
        : 'ms-9slice-panel';

  return (
    <section className={`${variantClass} ${className}`.trim()}>
      <svg
        aria-hidden="true"
        viewBox="0 0 8 8"
        className="w-2 h-2 pointer-events-none opacity-65 absolute top-1.5 left-1.5"
      >
        <rect x="0" y="0" width="6" height="2" fill="var(--ms-amber)" />
        <rect x="0" y="0" width="2" height="6" fill="var(--ms-amber)" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 8 8"
        className="w-2 h-2 pointer-events-none opacity-65 absolute bottom-1.5 right-1.5"
      >
        <rect x="2" y="6" width="6" height="2" fill="var(--ms-amber)" />
        <rect x="6" y="2" width="2" height="6" fill="var(--ms-amber)" />
      </svg>

      {(title || subtitle || headerActions) && (
        <header className="flex flex-wrap items-start justify-between gap-2 pb-3 mb-3 border-b border-current/15">
          <div className="min-w-0">
            {title && (
              <h3 className="ms-text-subtitle font-pixel-heading font-bold ms-text-amber">
                {title}
              </h3>
            )}
            {subtitle && <p className="ms-text-caption ms-text-secondary mt-0.5">{subtitle}</p>}
          </div>
          {headerActions && <div className="flex items-center gap-2 shrink-0">{headerActions}</div>}
        </header>
      )}

      {children}
    </section>
  );
}
