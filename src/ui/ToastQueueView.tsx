import { MAX_TOAST_VISIBLE, Toast, type ToastQueueEntry } from './kit';

interface ToastQueueViewProps {
  items: readonly ToastQueueEntry[];
  onDismiss: (id: string) => void;
}

/**
 * Menampilkan maksimal MAX_TOAST_VISIBLE (3) notifikasi serentak dengan jeda otomatis saat hover/fokus.
 */
export function ToastQueueView({ items, onDismiss }: ToastQueueViewProps) {
  const visible = items.slice(-MAX_TOAST_VISIBLE);
  if (visible.length === 0) return null;

  return (
    <div data-testid="ms-toast-queue" className="w-full space-y-2">
      {visible.map((entry) => (
        <Toast
          key={entry.id}
          message={entry.message}
          tone={entry.tone}
          onDismiss={() => onDismiss(entry.id)}
        />
      ))}
    </div>
  );
}
