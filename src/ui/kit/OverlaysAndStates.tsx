import { useRef, useState, type ReactNode } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { UI_LAYOUT_BALANCE } from '../../data/balance';
import { ID_STRINGS } from '../../i18n/id';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';
import { UI_SEMANTIC_TOKENS, Z_LAYERS, type SemanticTone } from '../tokens';

export const MAX_MODAL_STACK = UI_LAYOUT_BALANCE.maxModalStack; // 2
export const MAX_TOAST_VISIBLE = UI_LAYOUT_BALANCE.maxToastQueue; // 3

/** Menambahkan modal ke antrean tumpukan dengan batas maksimum 2 lapisan aktif */
export function pushModalStack(stack: readonly string[], modalId: string): string[] {
  const filtered = stack.filter((id) => id !== modalId);
  const next = [...filtered, modalId];
  if (next.length > MAX_MODAL_STACK) {
    return next.slice(next.length - MAX_MODAL_STACK);
  }
  return next;
}

export interface ToastQueueEntry {
  id: string;
  message: string;
  tone: SemanticTone;
  paused?: boolean;
}

/** Menambahkan notifikasi toast ke antrean tampilan dengan batas maksimum 3 aktif sekaligus */
export function enqueueToastItem(
  queue: readonly ToastQueueEntry[],
  item: ToastQueueEntry
): ToastQueueEntry[] {
  const filtered = queue.filter((q) => q.id !== item.id);
  const next = [...filtered, item];
  if (next.length > MAX_TOAST_VISIBLE) {
    return next.slice(next.length - MAX_TOAST_VISIBLE);
  }
  return next;
}

export interface ModalProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  size?: 'md' | 'lg' | 'xl' | 'full';
  stackLevel?: 1 | 2;
  closeOnBackdrop?: boolean;
  footer?: ReactNode;
  headerBadge?: ReactNode;
  children: ReactNode;
}

/**
 * Dialog modal standar Midnight Solder:
 * - Mengunci fokus keyboard & menutup lewat tombol Esc via useModalFocusTrap
 * - Membatasi tumpukan lapisan pada Z_LAYERS.modalBase (lapisan 1) atau modalTop (lapisan 2)
 */
export function Modal({
  isOpen,
  title,
  subtitle,
  onClose,
  size = 'lg',
  stackLevel = 1,
  closeOnBackdrop = false,
  footer,
  headerBadge,
  children,
}: ModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen, dialogRef, onClose);

  if (!isOpen) return null;

  const sizeClass =
    size === 'md'
      ? 'max-w-xl'
      : size === 'xl'
        ? 'max-w-5xl'
        : size === 'full'
          ? 'max-w-6xl'
          : 'max-w-3xl';

  const zIndex = stackLevel === 2 ? Z_LAYERS.modalTop : Z_LAYERS.modalBase;

  return (
    <div
      className="ms-modal-backdrop"
      style={{ zIndex }}
      onClick={(e) => {
        if (closeOnBackdrop && e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-stack-level={stackLevel}
        className={`ms-modal-dialog ${sizeClass}`}
      >
        <header className="flex items-start justify-between gap-3 p-4 border-b border-current/15 shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="ms-text-title font-pixel-heading font-bold ms-text-amber">
                {title}
              </h2>
              {headerBadge}
            </div>
            {subtitle && <p className="ms-text-caption ms-text-secondary mt-1">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ID_STRINGS.uiKit.modalClose}
            className="ms-btn ms-btn-ghost shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        <div className="ms-modal-body">{children}</div>

        {footer && (
          <footer className="flex flex-wrap items-center justify-end gap-2 p-3 border-t border-current/15 shrink-0">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}

export interface ToastProps {
  message: string;
  tone?: SemanticTone;
  onDismiss?: () => void;
  onPauseChange?: (paused: boolean) => void;
}

export function Toast({ message, tone = 'info', onDismiss, onPauseChange }: ToastProps) {
  const [hovered, setHovered] = useState(false);
  const token = UI_SEMANTIC_TOKENS[tone];

  const handlePause = (state: boolean) => {
    setHovered(state);
    onPauseChange?.(state);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      data-toast-paused={hovered ? 'true' : 'false'}
      onMouseEnter={() => handlePause(true)}
      onMouseLeave={() => handlePause(false)}
      onFocus={() => handlePause(true)}
      onBlur={() => handlePause(false)}
      className={`ms-toast-item ms-tone-${tone} flex items-center justify-between gap-2`}
    >
      <div className="flex items-start gap-2 min-w-0 font-mono">
        <span aria-hidden="true" className="font-bold shrink-0">
          {token.symbol}
        </span>
        <span className="ms-text-body break-words">{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup notifikasi"
          className="ms-btn ms-btn-ghost shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function PixelStatusIcon({ kind }: { kind: 'empty' | 'loading' | 'error' }) {
  if (kind === 'loading') {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" className="w-10 h-10 mx-auto">
        <rect x="2" y="6" width="12" height="6" fill="var(--ms-cutting-mat)" />
        <rect x="4" y="4" width="8" height="2" fill="var(--ms-cyan)" />
        <rect x="5" y="8" width="2" height="2" fill="var(--ms-amber)" />
        <rect x="9" y="8" width="2" height="2" fill="var(--ms-amber)" />
      </svg>
    );
  }
  if (kind === 'error') {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" className="w-10 h-10 mx-auto">
        <rect x="3" y="2" width="10" height="12" fill="var(--ms-coral-surface)" />
        <rect x="7" y="4" width="2" height="5" fill="var(--ms-coral-text)" />
        <rect x="7" y="10" width="2" height="2" fill="var(--ms-coral-text)" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="w-10 h-10 mx-auto">
      <rect x="3" y="5" width="8" height="8" fill="var(--ms-surface-elevated)" />
      <rect x="11" y="7" width="2" height="4" fill="var(--ms-amber)" />
      <rect x="5" y="2" width="1" height="2" fill="var(--ms-cyan)" />
      <rect x="8" y="2" width="1" height="2" fill="var(--ms-cyan)" />
    </svg>
  );
}

export interface EmptyStateProps {
  title?: string;
  hint?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title = ID_STRINGS.uiKit.emptyTitle,
  hint = ID_STRINGS.uiKit.emptyHint,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="ms-panel ms-9slice-inset text-center space-y-2 py-6">
      <PixelStatusIcon kind="empty" />
      <h4 className="ms-text-subtitle font-bold ms-text-cream">{title}</h4>
      <p className="ms-text-body ms-text-secondary max-w-md mx-auto">{hint}</p>
      {actionLabel && onAction && (
        <div className="pt-2">
          <button type="button" onClick={onAction} className="ms-btn ms-btn-secondary">
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
}

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = ID_STRINGS.uiKit.errorTitle,
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div role="alert" className="ms-panel ms-tone-danger text-center space-y-2 py-5">
      <PixelStatusIcon kind="error" />
      <h4 className="ms-text-subtitle font-bold">{title}</h4>
      <p className="ms-text-body max-w-md mx-auto">{message}</p>
      {onRetry && (
        <div className="pt-2">
          <button type="button" onClick={onRetry} className="ms-btn ms-btn-primary">
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>{ID_STRINGS.uiKit.retryButton}</span>
          </button>
        </div>
      )}
    </div>
  );
}

export interface LoadingStateProps {
  label?: string;
}

export function LoadingState({ label = ID_STRINGS.uiKit.loadingLabel }: LoadingStateProps) {
  return (
    <div role="status" aria-live="polite" className="ms-panel text-center space-y-2 py-6">
      <PixelStatusIcon kind="loading" />
      <p className="ms-text-body font-mono ms-text-cyan">{label}</p>
    </div>
  );
}
