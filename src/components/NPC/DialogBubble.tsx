/**
 * DialogBubble Component
 * NPC 대화 말풍선을 렌더링합니다.
 * 선택적 타이핑 효과를 지원합니다.
 */

import { useState, useEffect, useRef } from 'react';

interface DialogBubbleProps {
  text: string;
  isTyping?: boolean;
  typingSpeed?: number;
  onTypingComplete?: () => void;
  variant?: 'default' | 'hint' | 'success' | 'error';
  className?: string;
}

/**
 * 변형별 스타일 매핑
 */
const variantStyles: Record<
  'default' | 'hint' | 'success' | 'error',
  { bg: string; border: string; text: string; arrow: string }
> = {
  default: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-900',
    arrow: 'bg-amber-50 border-amber-200',
  },
  hint: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-900',
    arrow: 'bg-blue-50 border-blue-200',
  },
  success: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-900',
    arrow: 'bg-green-50 border-green-200',
  },
  error: {
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    text: 'text-orange-900',
    arrow: 'bg-orange-50 border-orange-200',
  },
};

export function DialogBubble({
  text,
  isTyping = false,
  typingSpeed = 30,
  onTypingComplete,
  variant = 'default',
  className = '',
}: DialogBubbleProps) {
  const [displayedText, setDisplayedText] = useState(isTyping ? '' : text);
  const [isComplete, setIsComplete] = useState(!isTyping);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const indexRef = useRef(0);

  const styles = variantStyles[variant];

  // 타이핑 효과
  useEffect(() => {
    // 새 텍스트로 리셋
    if (isTyping) {
      setDisplayedText('');
      setIsComplete(false);
      indexRef.current = 0;
    } else {
      setDisplayedText(text);
      setIsComplete(true);
      return;
    }

    const typeNextChar = () => {
      if (indexRef.current < text.length) {
        setDisplayedText(text.slice(0, indexRef.current + 1));
        indexRef.current += 1;
        timeoutRef.current = setTimeout(typeNextChar, typingSpeed);
      } else {
        setIsComplete(true);
        onTypingComplete?.();
      }
    };

    // 약간의 딜레이 후 시작
    timeoutRef.current = setTimeout(typeNextChar, 100);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [text, isTyping, typingSpeed, onTypingComplete]);

  // 클릭시 타이핑 스킵
  const handleClick = () => {
    if (!isComplete && isTyping) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      setDisplayedText(text);
      setIsComplete(true);
      onTypingComplete?.();
    }
  };

  return (
    <div
      className={`
        relative
        ${styles.bg}
        ${styles.border}
        border-2
        rounded-2xl
        p-4
        shadow-md
        transition-all
        duration-200
        ${isTyping && !isComplete ? 'cursor-pointer' : ''}
        ${className}
      `}
      onClick={handleClick}
      role="region"
      aria-live="polite"
      aria-label="NPC 대화"
    >
      {/* 말풍선 화살표 (위쪽) */}
      <div
        className={`
          absolute
          -top-3
          left-1/2
          transform
          -translate-x-1/2
          w-4
          h-4
          ${styles.arrow}
          border-l-2
          border-t-2
          rotate-45
        `}
        aria-hidden="true"
      />

      {/* 텍스트 내용 */}
      <p
        className={`
          ${styles.text}
          text-sm
          leading-relaxed
          whitespace-pre-wrap
        `}
      >
        {displayedText}
        {/* 타이핑 커서 */}
        {isTyping && !isComplete && (
          <span className="inline-block w-0.5 h-4 bg-amber-600 ml-0.5 animate-blink align-text-bottom" />
        )}
      </p>

      {/* 타이핑 중 스킵 힌트 */}
      {isTyping && !isComplete && (
        <p className="text-xs text-gray-400 mt-2 text-right">
          클릭하여 건너뛰기
        </p>
      )}
    </div>
  );
}

export default DialogBubble;
