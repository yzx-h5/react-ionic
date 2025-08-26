import { AiSession } from './AiSession';

export interface AiSessionSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentSessionId?: string;
  onSessionSelect: (session: AiSession) => void;
  onNewSession: () => void;
}


