import type { ConsoleMessage } from '../../types';

interface ConsolePanelProps {
  messages: ConsoleMessage[];
  onClear: () => void;
}

export function ConsolePanel({ messages, onClear }: ConsolePanelProps) {
  const getMessageStyle = (type: ConsoleMessage['type']) => {
    switch (type) {
      case 'success':
        return 'text-green-400';
      case 'error':
        return 'text-red-400';
      case 'output':
        return 'text-cyan-300';
      default:
        return 'text-gray-300';
    }
  };

  const getMessagePrefix = (type: ConsoleMessage['type']) => {
    switch (type) {
      case 'success':
        return '✓';
      case 'error':
        return '✗';
      case 'output':
        return '>';
      default:
        return '#';
    }
  };

  return (
    <div className="h-full flex flex-col rounded-xl overflow-hidden border-4 border-gray-700 shadow-lg">
      {/* 터미널 헤더 */}
      <div className="bg-gray-800 px-4 py-2 flex items-center justify-between border-b border-gray-600">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
          </div>
          <span className="text-sm font-mono text-gray-400 ml-2">📺 콘솔</span>
        </div>
        <button
          onClick={onClear}
          className="text-xs text-gray-500 hover:text-gray-300 transition-colors px-2 py-1 rounded hover:bg-gray-700"
        >
          지우기
        </button>
      </div>

      {/* 터미널 본문 */}
      <div className="flex-1 bg-gray-900 p-4 overflow-y-auto font-mono text-sm">
        {messages.length === 0 ? (
          <div className="text-gray-500">
            <p className="mb-1"># CarrotFarm Python Console</p>
            <p className="text-xs"># 코드를 실행하면 결과가 여기에 표시됩니다</p>
            <p className="mt-2 animate-pulse text-green-500">▌</p>
          </div>
        ) : (
          <div className="space-y-1">
            {messages.map((msg) => (
              <div key={msg.id} className={`${getMessageStyle(msg.type)} break-words`}>
                <span className="text-gray-600 text-xs mr-2">
                  [{msg.timestamp.toLocaleTimeString('ko-KR', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}]
                </span>
                <span className="mr-1 opacity-70">{getMessagePrefix(msg.type)}</span>
                {msg.text}
              </div>
            ))}
            <div className="animate-pulse text-green-500 mt-1">▌</div>
          </div>
        )}
      </div>
    </div>
  );
}
