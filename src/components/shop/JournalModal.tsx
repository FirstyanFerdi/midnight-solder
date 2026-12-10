import { TechnicianBookModal } from './TechnicianBookModal';
import { MiniGameType } from '../../types/game';

interface JournalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLaunchGhostChallenge?: (moduleType: MiniGameType, variant: string) => void;
}

export function JournalModal({
  isOpen,
  onClose,
  onLaunchGhostChallenge,
}: JournalModalProps) {
  return (
    <TechnicianBookModal
      isOpen={isOpen}
      initialTab="MAIN"
      onClose={onClose}
      onLaunchGhostChallenge={onLaunchGhostChallenge}
    />
  );
}
