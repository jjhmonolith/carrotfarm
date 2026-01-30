/**
 * QAMatcher
 * 사용자 질문을 분석하고 적절한 답변을 찾습니다.
 */

import type { QAResult, QATopic } from '../../types';
import { answerQuestion } from '../../services/openai';

import pythonBasics from '../../data/knowledge/python_basics.json';
import farmApi from '../../data/knowledge/farm_api.json';
import errors from '../../data/knowledge/errors.json';

interface KnowledgeBase {
  id: string;
  name: string;
  keywords: string[];
  topics: Record<string, QATopic>;
}

// 지식베이스 로드
const knowledgeBases: KnowledgeBase[] = [
  pythonBasics as unknown as KnowledgeBase,
  farmApi as unknown as KnowledgeBase,
  errors as unknown as KnowledgeBase,
];

// 폴백 메시지
const FALLBACK = {
  noMatch: '음... 그건 잘 모르겠어요. 현재 미션의 힌트를 확인해볼까요?',
  tooVague: '좀 더 구체적으로 물어봐 주실 수 있나요?',
};

/**
 * 질문에서 키워드를 추출합니다.
 */
function extractKeywords(question: string): string[] {
  // 소문자로 변환하고 특수문자 제거
  const normalized = question.toLowerCase().replace(/[?!.,]/g, '');

  // 단어로 분리
  const words = normalized.split(/\s+/).filter((w) => w.length > 1);

  return words;
}

/**
 * 키워드 매칭 점수를 계산합니다.
 */
function calculateMatchScore(keywords: string[], patterns: string[]): number {
  let score = 0;

  for (const keyword of keywords) {
    for (const pattern of patterns) {
      if (pattern.includes(keyword) || keyword.includes(pattern)) {
        score += 1;
      }
    }
  }

  return score;
}

/**
 * 지식베이스에서 가장 적합한 토픽을 찾습니다.
 */
function findBestTopic(
  keywords: string[]
): { topic: QATopic; category: string; score: number } | null {
  let bestMatch: { topic: QATopic; category: string; score: number } | null = null;

  for (const kb of knowledgeBases) {
    // 카테고리 키워드 매칭
    const categoryScore = calculateMatchScore(keywords, kb.keywords);

    for (const [, topic] of Object.entries(kb.topics)) {
      // 질문 패턴 매칭
      const patternScore = calculateMatchScore(keywords, topic.questionPatterns);

      const totalScore = categoryScore + patternScore * 2; // 패턴 매칭에 더 높은 가중치

      if (totalScore > 0 && (!bestMatch || totalScore > bestMatch.score)) {
        bestMatch = {
          topic: topic as QATopic,
          category: kb.name,
          score: totalScore,
        };
      }
    }
  }

  return bestMatch;
}

/**
 * 질문에 대한 답변을 찾습니다.
 */
export function matchQuestion(question: string): QAResult {
  // 질문이 너무 짧으면
  if (question.trim().length < 2) {
    return {
      found: false,
      answer: FALLBACK.tooVague,
    };
  }

  // 키워드 추출
  const keywords = extractKeywords(question);

  if (keywords.length === 0) {
    return {
      found: false,
      answer: FALLBACK.tooVague,
    };
  }

  // 지식베이스에서 매칭
  const match = findBestTopic(keywords);

  if (match && match.score >= 1) {
    let answer = match.topic.answer;

    // 예제가 있으면 추가
    if (match.topic.example) {
      answer += `\n\n예시:\n${match.topic.example}`;
    }

    return {
      found: true,
      topic: match.topic,
      category: match.category,
      answer,
    };
  }

  // 매칭 실패
  return {
    found: false,
    answer: FALLBACK.noMatch,
  };
}

/**
 * AI를 사용해 질문에 답변합니다 (폴백용).
 */
export async function matchQuestionWithAI(question: string): Promise<QAResult> {
  // 먼저 지식베이스에서 찾기
  const localResult = matchQuestion(question);

  if (localResult.found) {
    return localResult;
  }

  // 지식베이스에서 못 찾으면 AI 사용
  try {
    const aiAnswer = await answerQuestion(question);
    return {
      found: true,
      answer: aiAnswer,
    };
  } catch (error) {
    console.error('AI 답변 생성 실패:', error);
    return {
      found: false,
      answer: FALLBACK.noMatch,
    };
  }
}

/**
 * 특정 카테고리의 모든 토픽을 가져옵니다.
 */
export function getTopicsByCategory(categoryId: string): QATopic[] {
  const kb = knowledgeBases.find((k) => k.id === categoryId);
  if (!kb) return [];

  return Object.values(kb.topics) as QATopic[];
}

/**
 * 관련 토픽을 가져옵니다.
 */
export function getRelatedTopics(topicId: string): QATopic[] {
  for (const kb of knowledgeBases) {
    const topic = kb.topics[topicId] as QATopic | undefined;
    if (topic?.related) {
      return topic.related
        .map((id) => {
          for (const k of knowledgeBases) {
            if (k.topics[id]) return k.topics[id] as QATopic;
          }
          return null;
        })
        .filter((t): t is QATopic => t !== null);
    }
  }

  return [];
}

/**
 * 모든 카테고리 목록을 가져옵니다.
 */
export function getCategories(): { id: string; name: string }[] {
  return knowledgeBases.map((kb) => ({ id: kb.id, name: kb.name }));
}

export default {
  matchQuestion,
  matchQuestionWithAI,
  getTopicsByCategory,
  getRelatedTopics,
  getCategories,
};
