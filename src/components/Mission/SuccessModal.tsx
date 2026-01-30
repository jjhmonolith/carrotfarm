/**
 * SuccessModal Component
 * 미션 완료 축하 모달을 표시합니다.
 */

import { useEffect, useRef } from 'react';
import type { Mission } from '../../types';

interface SuccessModalProps {
  mission: Mission;
  onNext: () => void;
  onReplay: () => void;
  isOpen: boolean;
}

export function SuccessModal({ mission, onNext, onReplay, isOpen }: SuccessModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const firstButtonRef = useRef<HTMLButtonElement>(null);

  // 모달 열릴 때 포커스 트랩
  useEffect(() => {
    if (isOpen && firstButtonRef.current) {
      firstButtonRef.current.focus();
    }
  }, [isOpen]);

  // ESC 키로 닫기 방지 (명시적인 액션 필요)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return;

      // Tab 키 트랩
      if (event.key === 'Tab' && modalRef.current) {
        const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="success-modal-title"
    >
      {/* 배경 오버레이 */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fadeIn"
        aria-hidden="true"
      />

      {/* 모달 컨텐츠 */}
      <div
        ref={modalRef}
        className="
          relative w-full max-w-md
          bg-gradient-to-b from-white to-amber-50
          rounded-2xl shadow-2xl
          overflow-hidden
          animate-bounceIn
        "
      >
        {/* 상단 장식 */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-green-400 via-emerald-400 to-green-400" />

        {/* 축하 이모지 배경 */}
        <div className="absolute top-4 left-4 text-6xl opacity-10 select-none" aria-hidden="true">
          <span className="animate-float">🎉</span>
        </div>
        <div className="absolute top-4 right-4 text-6xl opacity-10 select-none" aria-hidden="true">
          <span className="animate-float" style={{ animationDelay: '0.5s' }}>🌟</span>
        </div>

        <div className="relative px-6 py-8 text-center">
          {/* 성공 아이콘 */}
          <div className="mb-4 inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 shadow-lg shadow-green-200">
            <svg
              className="w-10 h-10 text-white animate-checkmark"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={3}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          {/* 타이틀 */}
          <h2
            id="success-modal-title"
            className="text-2xl font-bold text-amber-900 mb-2"
          >
            미션 완료!
          </h2>

          {/* 미션 정보 */}
          <div className="mb-4">
            <span className="inline-block px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm font-medium">
              {mission.chapter}-{mission.order}: {mission.title}
            </span>
          </div>

          {/* 성공 메시지 */}
          <p className="text-amber-700 mb-6 leading-relaxed">
            {mission.successMessage}
          </p>

          {/* 학습 목표 달성 */}
          <div className="mb-6 p-4 bg-green-50 rounded-xl border border-green-200">
            <div className="flex items-center justify-center gap-2 mb-2">
              <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              <span className="text-sm font-semibold text-green-700">학습 목표 달성</span>
            </div>
            <p className="text-sm text-green-600">{mission.learningGoal}</p>
          </div>

          {/* 버튼들 */}
          <div className="flex gap-3">
            <button
              onClick={onReplay}
              className="
                flex-1 py-3 px-4 rounded-xl
                bg-white border-2 border-amber-200
                hover:bg-amber-50 hover:border-amber-300
                text-amber-800 font-medium
                transition-all duration-200
                focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2
              "
              aria-label="이 미션을 다시 시도합니다"
            >
              <span className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                다시하기
              </span>
            </button>

            <button
              ref={firstButtonRef}
              onClick={onNext}
              className="
                flex-1 py-3 px-4 rounded-xl
                bg-gradient-to-r from-green-500 to-emerald-500
                hover:from-green-600 hover:to-emerald-600
                text-white font-medium shadow-lg shadow-green-200
                transition-all duration-200
                focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-2
              "
              aria-label="다음 미션으로 진행합니다"
            >
              <span className="flex items-center justify-center gap-2">
                다음 미션
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SuccessModal;
