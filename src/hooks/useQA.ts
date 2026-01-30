/**
 * useQA Hook
 * Q&A 기능을 관리합니다.
 */

import { useState, useCallback } from 'react';
import type { QAResult, QATopic } from '../types';
import {
  matchQuestion,
  matchQuestionWithAI,
  getCategories,
  getTopicsByCategory,
  getRelatedTopics,
} from '../core/npc/QAMatcher';

export interface QAHistoryItem {
  id: string;
  question: string;
  answer: string;
  topic?: QATopic;
  category?: string;
  timestamp: Date;
}

export interface UseQAReturn {
  // 상태
  isLoading: boolean;
  currentAnswer: string | null;
  history: QAHistoryItem[];

  // 액션
  askQuestion: (question: string, useAI?: boolean) => Promise<QAResult>;
  clearAnswer: () => void;
  clearHistory: () => void;

  // 지식베이스
  getCategories: () => { id: string; name: string }[];
  getTopicsByCategory: (categoryId: string) => QATopic[];
  getRelatedTopics: (topicId: string) => QATopic[];
}

export function useQA(): UseQAReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [currentAnswer, setCurrentAnswer] = useState<string | null>(null);
  const [history, setHistory] = useState<QAHistoryItem[]>([]);

  // 질문하기
  const askQuestion = useCallback(
    async (question: string, useAI: boolean = true): Promise<QAResult> => {
      setIsLoading(true);

      try {
        // AI 사용 여부에 따라 다른 함수 호출
        const result = useAI
          ? await matchQuestionWithAI(question)
          : matchQuestion(question);

        setCurrentAnswer(result.answer);

        // 히스토리에 추가
        const historyItem: QAHistoryItem = {
          id: `qa_${Date.now()}`,
          question,
          answer: result.answer,
          topic: result.topic,
          category: result.category,
          timestamp: new Date(),
        };

        setHistory((prev) => [...prev, historyItem]);

        return result;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // 현재 답변 지우기
  const clearAnswer = useCallback(() => {
    setCurrentAnswer(null);
  }, []);

  // 히스토리 지우기
  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  return {
    // 상태
    isLoading,
    currentAnswer,
    history,

    // 액션
    askQuestion,
    clearAnswer,
    clearHistory,

    // 지식베이스
    getCategories,
    getTopicsByCategory,
    getRelatedTopics,
  };
}

export default useQA;
