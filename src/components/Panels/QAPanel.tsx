/**
 * QAPanel Component
 * 할아버지에게 질문하는 Q&A 패널입니다.
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { useQA } from '../../hooks/useQA';
import { GrandpaAvatar } from '../NPC/GrandpaAvatar';
import { DialogBubble } from '../NPC/DialogBubble';

interface QAPanelProps {
  className?: string;
  onClose?: () => void;
}

export function QAPanel({ className = '', onClose }: QAPanelProps) {
  const [question, setQuestion] = useState('');
  const [useAI, setUseAI] = useState(true);
  const { isLoading, history, askQuestion, clearHistory } = useQA();
  const inputRef = useRef<HTMLInputElement>(null);
  const historyEndRef = useRef<HTMLDivElement>(null);

  // 질문 제출
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!question.trim() || isLoading) return;

      await askQuestion(question.trim(), useAI);
      setQuestion('');
    },
    [question, isLoading, askQuestion, useAI]
  );

  // 히스토리 스크롤
  useEffect(() => {
    historyEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history.length]);

  // 포커스 설정
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // 예시 질문들
  const exampleQuestions = [
    'for문은 어떻게 사용하나요?',
    '물 주는 방법을 알려주세요',
    '함수는 뭔가요?',
    '당근은 어떻게 심나요?',
  ];

  const handleExampleClick = (exampleQuestion: string) => {
    setQuestion(exampleQuestion);
    inputRef.current?.focus();
  };

  return (
    <div
      className={`
        bg-white
        rounded-xl
        shadow-lg
        flex
        flex-col
        overflow-hidden
        ${className}
      `}
      role="dialog"
      aria-label="Q&A 패널"
    >
      {/* 헤더 */}
      <div className="bg-gradient-to-r from-amber-100 to-orange-100 px-4 py-3 flex items-center justify-between border-b border-amber-200">
        <div className="flex items-center gap-3">
          <GrandpaAvatar
            expression={isLoading ? 'thinking' : 'normal'}
            size="sm"
          />
          <div>
            <h2 className="text-lg font-bold text-amber-800">
              할아버지에게 물어보기
            </h2>
            <p className="text-xs text-amber-600">
              Python과 농사에 대해 질문해보세요!
            </p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-amber-600 hover:text-amber-800 transition-colors p-1"
            aria-label="닫기"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        )}
      </div>

      {/* 히스토리 영역 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-farm-bg to-white min-h-[200px] max-h-[400px]">
        {history.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-amber-700 mb-4">
              무엇이든 물어보세요! 제가 도와드릴게요.
            </p>
            {/* 예시 질문 */}
            <div className="space-y-2">
              <p className="text-xs text-gray-500 mb-2">예시 질문:</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {exampleQuestions.map((eq, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleExampleClick(eq)}
                    className="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 text-xs rounded-full transition-colors"
                  >
                    {eq}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          history.map((item) => (
            <div key={item.id} className="space-y-3">
              {/* 질문 */}
              <div className="flex justify-end">
                <div className="bg-farm-plant text-white px-4 py-2 rounded-2xl rounded-br-sm max-w-[80%] shadow">
                  <p className="text-sm">{item.question}</p>
                </div>
              </div>
              {/* 답변 */}
              <div className="flex justify-start">
                <div className="max-w-[85%]">
                  <DialogBubble
                    text={item.answer}
                    variant={item.topic ? 'default' : 'hint'}
                  />
                  {item.topic?.example && (
                    <div className="mt-2 ml-4 p-3 bg-gray-900 rounded-lg">
                      <p className="text-xs text-gray-400 mb-1">예시 코드:</p>
                      <pre className="text-xs text-green-400 font-mono whitespace-pre-wrap">
                        {item.topic.example}
                      </pre>
                    </div>
                  )}
                  {item.category && (
                    <p className="text-xs text-gray-400 mt-1 ml-4">
                      카테고리: {item.category}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
        {/* 로딩 상태 */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl px-4 py-3 flex items-center gap-2">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce [animation-delay:300ms]" />
              </div>
              <span className="text-sm text-amber-700">생각하는 중...</span>
            </div>
          </div>
        )}
        <div ref={historyEndRef} />
      </div>

      {/* 입력 영역 */}
      <div className="border-t border-gray-200 p-4 bg-white">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="질문을 입력하세요..."
              disabled={isLoading}
              className="
                flex-1
                px-4
                py-2
                border-2
                border-amber-200
                rounded-full
                focus:outline-none
                focus:border-amber-400
                focus:ring-2
                focus:ring-amber-100
                disabled:bg-gray-100
                disabled:cursor-not-allowed
                text-sm
                transition-all
              "
              aria-label="질문 입력"
            />
            <button
              type="submit"
              disabled={!question.trim() || isLoading}
              className="
                px-6
                py-2
                bg-farm-carrot
                hover:bg-orange-600
                disabled:bg-gray-300
                disabled:cursor-not-allowed
                text-white
                rounded-full
                font-medium
                text-sm
                transition-colors
                shadow-md
                hover:shadow-lg
              "
              aria-label="질문하기"
            >
              {isLoading ? '...' : '질문'}
            </button>
          </div>

          {/* 옵션 */}
          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={useAI}
                onChange={(e) => setUseAI(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-amber-500 focus:ring-amber-400"
              />
              <span>AI 응답 사용</span>
            </label>

            {history.length > 0 && (
              <button
                type="button"
                onClick={clearHistory}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                대화 기록 지우기
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default QAPanel;
