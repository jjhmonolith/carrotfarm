import { GrandpaAvatar } from '../NPC/GrandpaAvatar';
import type { Expression } from '../../types';

interface ChatMessageProps {
  type: 'user' | 'grandpa';
  message: string;
  expression?: Expression;
  timestamp?: Date;
}

export function ChatMessage({ type, message, expression = 'normal', timestamp }: ChatMessageProps) {
  const isUser = type === 'user';

  return (
    <div className={`flex gap-2 mb-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isUser && (
        <div className="flex-shrink-0">
          <GrandpaAvatar expression={expression} size="sm" />
        </div>
      )}
      <div
        className={`chat-message ${isUser ? 'chat-message-user' : 'chat-message-grandpa'} animate-bubble-pop`}
      >
        {message}
        {timestamp && (
          <div className={`text-xs mt-1 opacity-60`}>
            {timestamp.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
          </div>
        )}
      </div>
    </div>
  );
}
