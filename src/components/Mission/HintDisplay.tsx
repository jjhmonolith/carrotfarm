/**
 * HintDisplay Component
 * 힌트를 표시하고 추가 힌트 공개 기능을 제공합니다.
 */

interface HintDisplayProps {
  hints: string[];
  revealedCount: number;
  onRevealMore: () => void;
}

export function HintDisplay({ hints, revealedCount, onRevealMore }: HintDisplayProps) {
  const hasMoreHints = revealedCount < hints.length;
  const revealedHints = hints.slice(0, revealedCount);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-amber-800 flex items-center gap-2">
          <span className="text-lg" aria-hidden="true">
            <svg className="w-5 h-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </span>
          힌트
          {revealedCount > 0 && (
            <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
              {revealedCount}/{hints.length}
            </span>
          )}
        </h3>
      </div>

      {/* 공개된 힌트 목록 */}
      {revealedHints.length > 0 ? (
        <ul className="space-y-2" role="list" aria-label="공개된 힌트 목록">
          {revealedHints.map((hint, index) => (
            <li
              key={index}
              className="relative pl-4 py-2 text-sm text-amber-900 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg border-l-4 border-amber-400 animate-fadeIn"
              role="listitem"
            >
              <span className="absolute left-0 top-0 -translate-x-1/2 translate-y-1/2 w-6 h-6 bg-amber-400 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-sm">
                {index + 1}
              </span>
              <span className="ml-3 block">{hint}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-500 italic py-2">
          아직 공개된 힌트가 없습니다.
        </p>
      )}

      {/* 힌트 보기 버튼 */}
      {hasMoreHints ? (
        <button
          onClick={onRevealMore}
          className="
            w-full py-2.5 px-4 rounded-lg
            bg-gradient-to-r from-amber-100 to-orange-100
            hover:from-amber-200 hover:to-orange-200
            border border-amber-200 hover:border-amber-300
            text-amber-800 text-sm font-medium
            transition-all duration-200
            flex items-center justify-center gap-2
            focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2
          "
          aria-label={`힌트 ${revealedCount + 1} 보기`}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          힌트 {revealedCount + 1} 보기
          <span className="text-xs text-amber-600">
            ({hints.length - revealedCount}개 남음)
          </span>
        </button>
      ) : (
        revealedCount > 0 && (
          <div className="text-center py-2 text-sm text-gray-500 bg-gray-50 rounded-lg">
            모든 힌트를 확인했습니다.
          </div>
        )
      )}
    </div>
  );
}

export default HintDisplay;
