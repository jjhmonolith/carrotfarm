import { useState, useCallback, type FormEvent } from 'react';
import type { UseGrandpaReturn } from '../../hooks/useGrandpa';
import type { UseQAReturn } from '../../hooks/useQA';
import { GrandpaAvatar } from '../NPC/GrandpaAvatar';

interface GrandpaPanelProps {
  message?: string;
  // Phase 3 통합: useGrandpa 훅 반환값 (선택적)
  grandpa?: UseGrandpaReturn;
  // Phase 3 통합: useQA 훅 반환값 (선택적)
  qa?: UseQAReturn;
}

export function GrandpaPanel({ message, grandpa, qa }: GrandpaPanelProps) {
  const [questionInput, setQuestionInput] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  // Phase 3 시스템 사용 여부
  const useGrandpaSystem = !!grandpa;
  const useQASystem = !!qa;

  // 기본값
  const defaultMessage =
    "안녕하세요! 저는 호박씨 할아버지예요. 이 농장에서 Python으로 농사를 자동화하는 법을 알려드릴게요!";
  const expression = useGrandpaSystem ? grandpa.expression : 'normal';
  const currentDialog = useGrandpaSystem ? grandpa.currentDialog : null;
  const npcName = useGrandpaSystem ? grandpa.npcName : '호박씨 할아버지';

  // 표시할 메시지 결정
  const displayMessage = currentDialog?.text || message || defaultMessage;

  // 질문 제출 핸들러
  const handleAskQuestion = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (!questionInput.trim()) return;

      if (useQASystem && qa) {
        const result = await qa.askQuestion(questionInput);

        // grandpa 시스템이 있으면 대화로 표시
        if (useGrandpaSystem && grandpa) {
          grandpa.showHint(result.answer);
        }
      } else if (useGrandpaSystem && grandpa) {
        // QA 시스템이 없으면 기본 힌트 표시
        grandpa.showHint(`"${questionInput}"에 대한 답변을 찾고 있어요...`);
      }

      setQuestionInput('');
      setIsExpanded(false);
    },
    [questionInput, useQASystem, qa, useGrandpaSystem, grandpa]
  );

  // 빠른 질문 버튼들
  const quickQuestions = [
    { label: '심기', question: 'plant 함수는 어떻게 사용하나요?' },
    { label: '물주기', question: 'water 함수는 어떻게 사용하나요?' },
    { label: '수확', question: 'harvest 함수는 어떻게 사용하나요?' },
    { label: 'for문', question: 'for 반복문은 어떻게 사용하나요?' },
  ];

  const handleQuickQuestion = useCallback(
    (question: string) => {
      setQuestionInput(question);
      if (useQASystem && qa) {
        qa.askQuestion(question).then((result) => {
          if (useGrandpaSystem && grandpa) {
            grandpa.showHint(result.answer);
          }
        });
      }
    },
    [useQASystem, qa, useGrandpaSystem, grandpa]
  );

  return (
    <div className="bg-white rounded-xl p-4 shadow-md h-full flex flex-col">
      <h2 className="text-lg font-bold text-amber-800 mb-3 flex items-center gap-2">
        <span role="img" aria-label="grandpa">👴</span> {npcName}
      </h2>

      <div className="flex-1 flex flex-col items-center justify-center">
        {/* 캐릭터 아바타 - GrandpaAvatar 컴포넌트 사용 */}
        <GrandpaAvatar expression={expression} size="md" className="mb-3" />

        {/* 대화 말풍선 */}
        <div className="bg-amber-50 rounded-xl p-3 relative w-full">
          <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-amber-50 rotate-45" />
          <p className="text-sm text-amber-800 text-center leading-relaxed">
            {displayMessage}
          </p>

          {/* 대화 타입 뱃지 */}
          {currentDialog && (
            <div className="flex justify-center mt-2">
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  currentDialog.type === 'hint'
                    ? 'bg-blue-100 text-blue-700'
                    : currentDialog.type === 'success'
                      ? 'bg-green-100 text-green-700'
                      : currentDialog.type === 'error'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-gray-100 text-gray-700'
                }`}
              >
                {currentDialog.type === 'hint' && '힌트'}
                {currentDialog.type === 'success' && '성공'}
                {currentDialog.type === 'error' && '오류'}
                {currentDialog.type === 'greeting' && '인사'}
                {currentDialog.type === 'mission' && '미션'}
                {currentDialog.type === 'feedback' && '피드백'}
              </span>
            </div>
          )}
        </div>

        {/* Q&A 로딩 표시 */}
        {useQASystem && qa.isLoading && (
          <div className="mt-2 text-xs text-gray-500 flex items-center gap-1">
            <span className="animate-spin">⚙️</span> 답변을 찾고 있어요...
          </div>
        )}
      </div>

      {/* Q&A 입력 영역 */}
      <div className="mt-3 border-t pt-3">
        {/* 빠른 질문 버튼 */}
        <div className="flex flex-wrap gap-1 mb-2">
          {quickQuestions.map((q) => (
            <button
              key={q.label}
              onClick={() => handleQuickQuestion(q.question)}
              className="text-xs px-2 py-1 bg-amber-100 hover:bg-amber-200 text-amber-700 rounded transition-colors"
            >
              {q.label}
            </button>
          ))}
        </div>

        {/* 질문 입력 토글 버튼 */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full py-2 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-1"
        >
          <span role="img" aria-label="question">❓</span> 할아버지에게 물어보기
          <span className="text-xs">{isExpanded ? '▲' : '▼'}</span>
        </button>

        {/* 확장된 질문 입력 폼 */}
        {isExpanded && (
          <form onSubmit={handleAskQuestion} className="mt-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                placeholder="궁금한 것을 물어보세요..."
                className="flex-1 px-3 py-2 text-sm border border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                disabled={useQASystem && qa.isLoading}
              />
              <button
                type="submit"
                disabled={!questionInput.trim() || (useQASystem && qa.isLoading)}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:bg-gray-300 text-white rounded-lg text-sm font-medium transition-colors"
              >
                질문
              </button>
            </div>
          </form>
        )}

        {/* 최근 Q&A 히스토리 (최대 3개) */}
        {useQASystem && qa.history.length > 0 && (
          <div className="mt-2 max-h-24 overflow-y-auto">
            <p className="text-xs text-gray-500 mb-1">최근 질문:</p>
            {qa.history.slice(-3).reverse().map((item) => (
              <div
                key={item.id}
                className="text-xs text-gray-600 bg-gray-50 p-1.5 rounded mb-1 truncate"
                title={item.question}
              >
                Q: {item.question}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
