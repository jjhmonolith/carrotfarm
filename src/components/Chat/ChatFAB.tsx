import { useState, useCallback, useRef, useEffect, type FormEvent } from 'react';
import type { UseGrandpaReturn } from '../../hooks/useGrandpa';
import type { UseQAReturn } from '../../hooks/useQA';
import { ChatMessage } from './ChatMessage';
import { GrandpaAvatar } from '../NPC/GrandpaAvatar';

interface ChatFABProps {
  grandpa: UseGrandpaReturn;
  qa: UseQAReturn;
}

interface ChatItem {
  id: string;
  type: 'user' | 'grandpa';
  message: string;
  timestamp: Date;
}

export function ChatFAB({ grandpa, qa }: ChatFABProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [questionInput, setQuestionInput] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatItem[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 채팅창 열 때 초기 인사 메시지 추가
  useEffect(() => {
    if (isOpen && chatHistory.length === 0) {
      setChatHistory([
        {
          id: 'welcome',
          type: 'grandpa',
          message: '안녕하세요! 저는 호박씨 할아버지예요. 농장이나 Python에 대해 궁금한 것이 있으면 언제든 물어보세요!',
          timestamp: new Date(),
        },
      ]);
    }
  }, [isOpen, chatHistory.length]);

  // 새 메시지 추가 시 스크롤
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  // 열릴 때 input 포커스
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // grandpa 대화 변경 감지하여 채팅에 추가
  useEffect(() => {
    if (grandpa.currentDialog && grandpa.currentDialog.text) {
      const lastChat = chatHistory[chatHistory.length - 1];
      // 중복 방지
      if (!lastChat || lastChat.message !== grandpa.currentDialog.text) {
        setChatHistory((prev) => [
          ...prev,
          {
            id: `grandpa_${Date.now()}`,
            type: 'grandpa',
            message: grandpa.currentDialog!.text,
            timestamp: new Date(),
          },
        ]);
      }
    }
  }, [grandpa.currentDialog]);

  const handleToggle = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (!questionInput.trim() || qa.isLoading) return;

      const userMessage = questionInput.trim();
      setQuestionInput('');

      // 사용자 메시지 추가
      setChatHistory((prev) => [
        ...prev,
        {
          id: `user_${Date.now()}`,
          type: 'user',
          message: userMessage,
          timestamp: new Date(),
        },
      ]);

      // AI 질문
      const result = await qa.askQuestion(userMessage);

      // 할아버지 응답 추가
      setChatHistory((prev) => [
        ...prev,
        {
          id: `grandpa_${Date.now()}`,
          type: 'grandpa',
          message: result.answer,
          timestamp: new Date(),
        },
      ]);
    },
    [questionInput, qa]
  );

  const handleQuickQuestion = useCallback(
    async (question: string) => {
      if (qa.isLoading) return;

      // 사용자 메시지 추가
      setChatHistory((prev) => [
        ...prev,
        {
          id: `user_${Date.now()}`,
          type: 'user',
          message: question,
          timestamp: new Date(),
        },
      ]);

      // AI 질문
      const result = await qa.askQuestion(question);

      // 할아버지 응답 추가
      setChatHistory((prev) => [
        ...prev,
        {
          id: `grandpa_${Date.now()}`,
          type: 'grandpa',
          message: result.answer,
          timestamp: new Date(),
        },
      ]);
    },
    [qa]
  );

  const quickQuestions = [
    { label: '심기', question: 'plant 함수는 어떻게 사용하나요?' },
    { label: '물주기', question: 'water 함수는 어떻게 사용하나요?' },
    { label: '수확', question: 'harvest 함수는 어떻게 사용하나요?' },
    { label: 'for문', question: 'for 반복문은 어떻게 사용하나요?' },
  ];

  return (
    <div className="fab-container">
      {/* 펼쳐진 채팅창 */}
      {isOpen && (
        <div className="fab-chat animate-bubble-pop">
          {/* 헤더 */}
          <div className="game-card-header justify-between">
            <div className="flex items-center gap-2">
              <GrandpaAvatar expression={grandpa.expression} size="sm" />
              <span>호박씨 할아버지</span>
            </div>
            <button
              onClick={handleToggle}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition-colors"
              aria-label="채팅창 닫기"
            >
              ✕
            </button>
          </div>

          {/* 채팅 메시지 영역 */}
          <div className="flex-1 overflow-y-auto p-4 bg-gradient-to-b from-amber-50 to-white">
            {chatHistory.map((chat) => (
              <ChatMessage
                key={chat.id}
                type={chat.type}
                message={chat.message}
                expression={grandpa.expression}
                timestamp={chat.timestamp}
              />
            ))}
            {qa.isLoading && (
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                <GrandpaAvatar expression="thinking" size="sm" />
                <span className="animate-pulse">생각 중...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* 빠른 질문 */}
          <div className="px-4 py-2 border-t border-amber-200 bg-amber-50/50">
            <div className="flex flex-wrap gap-1">
              {quickQuestions.map((q) => (
                <button
                  key={q.label}
                  onClick={() => handleQuickQuestion(q.question)}
                  disabled={qa.isLoading}
                  className="text-xs px-2 py-1 bg-amber-100 hover:bg-amber-200 disabled:bg-gray-100 text-amber-700 disabled:text-gray-400 rounded-full transition-colors"
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          {/* 입력 영역 */}
          <form onSubmit={handleSubmit} className="p-3 border-t border-amber-200 bg-white">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                placeholder="궁금한 것을 물어보세요..."
                disabled={qa.isLoading}
                className="flex-1 px-4 py-2 text-sm border-2 border-amber-300 rounded-full focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent disabled:bg-gray-100"
              />
              <button
                type="submit"
                disabled={!questionInput.trim() || qa.isLoading}
                className="game-button px-4 py-2 rounded-full"
              >
                전송
              </button>
            </div>
          </form>
        </div>
      )}

      {/* FAB 버튼 (접힌 상태) */}
      {!isOpen && (
        <button
          onClick={handleToggle}
          className="fab-button animate-fab-float"
          aria-label="할아버지에게 질문하기"
        >
          <img
            src="/images/grandpa/normal.png"
            alt="호박씨 할아버지"
            onError={(e) => {
              // 이미지 로드 실패 시 이모지로 대체
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement!.innerHTML = '<span style="font-size: 2rem;">👴</span>';
            }}
          />
        </button>
      )}

      {/* 힌트 말풍선 (접힌 상태에서) */}
      {!isOpen && (
        <div className="absolute bottom-full right-0 mb-2 animate-bounce">
          <div className="bg-white px-3 py-2 rounded-lg shadow-lg text-sm text-amber-800 whitespace-nowrap border-2 border-amber-300">
            도움이 필요하면 클릭하세요!
            <div className="absolute bottom-0 right-6 transform translate-y-full">
              <div className="w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-white" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
