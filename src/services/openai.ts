/**
 * OpenAI API 서비스
 * GPT-5 mini + Responses API 사용
 */

import OpenAI from 'openai';
import type { Mission, OpenAIResponse } from '../types';

// OpenAI 클라이언트 초기화
const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true, // 프로덕션에서는 백엔드 프록시 권장
});

/**
 * 응답에서 텍스트 추출
 */
function extractText(response: OpenAIResponse): string {
  return response.output?.[0]?.content?.[0]?.text || '';
}

/**
 * 코드 분석 및 피드백 생성
 */
export async function getCodeFeedback(
  code: string,
  missionTitle: string,
  learningGoal: string
): Promise<string> {
  try {
    const response = await openai.responses.create({
      model: 'gpt-5-mini',
      input: `당신은 Python 초보자를 위한 친절한 프로그래밍 선생님입니다.
학습자가 작성한 코드를 분석하고 격려하는 피드백을 제공해주세요.

미션: ${missionTitle}
학습 목표: ${learningGoal}
학습자 코드:
\`\`\`python
${code}
\`\`\`

다음 형식으로 한국어로 짧게 답변해주세요 (총 3문장 이내):
1. 잘한 점 (1문장)
2. 개선 제안이 있다면 (선택적, 1문장)
3. 다음 단계에 대한 힌트 (1문장)`,
      max_output_tokens: 250,
      temperature: 0.7,
    }) as unknown as OpenAIResponse;

    return extractText(response);
  } catch (error) {
    console.error('OpenAI API 오류:', error);
    return '피드백을 생성하는 중 오류가 발생했습니다.';
  }
}

/**
 * Q&A 질문에 대한 답변 생성
 */
export async function answerQuestion(question: string): Promise<string> {
  try {
    const response = await openai.responses.create({
      model: 'gpt-5-mini',
      input: `당신은 "호박씨 할아버지"라는 친절한 노인 농부 캐릭터입니다.
Python 초보자가 농장 시뮬레이션 게임에서 프로그래밍을 배우고 있습니다.

게임에서 사용 가능한 함수:
- plant(x, y, crop): 작물 심기 (crop: 'carrot', 'potato', 'corn')
- water(x, y): 물 주기
- harvest(x, y): 수확하기
- tick(n): 시간 경과
- get_cell(x, y): 셀 상태 확인 (반환: {state, crop, stage, water})

학습자 질문: "${question}"

친절하고 따뜻한 할아버지 말투로 간단히 답변해주세요 (2-3문장).
필요하면 간단한 코드 예시를 포함해도 됩니다.`,
      max_output_tokens: 200,
      temperature: 0.8,
    }) as unknown as OpenAIResponse;

    return extractText(response);
  } catch (error) {
    console.error('OpenAI API 오류:', error);
    return '음... 질문을 이해하지 못했어요. 다시 물어봐 주시겠어요?';
  }
}

/**
 * 미션 성공 시 축하 메시지 생성
 */
export async function generateSuccessMessage(
  mission: Mission,
  code: string
): Promise<string> {
  try {
    const response = await openai.responses.create({
      model: 'gpt-5-mini',
      input: `당신은 "호박씨 할아버지"라는 친절한 노인 농부입니다.
학습자가 미션을 성공적으로 완료했습니다!

미션: ${mission.title}
학습 목표: ${mission.learningGoal}
학습자 코드:
\`\`\`python
${code}
\`\`\`

따뜻하고 자랑스러운 할아버지 말투로 축하 메시지를 작성해주세요 (2문장).`,
      max_output_tokens: 100,
      temperature: 0.8,
    }) as unknown as OpenAIResponse;

    return extractText(response);
  } catch (error) {
    console.error('OpenAI API 오류:', error);
    return mission.successMessage || '훌륭해요! 미션을 완료했어요!';
  }
}

/**
 * 에러 발생 시 친절한 설명 생성
 */
export async function explainError(
  errorType: string,
  errorMessage: string,
  code: string
): Promise<string> {
  try {
    const response = await openai.responses.create({
      model: 'gpt-5-mini',
      input: `당신은 Python 초보자를 위한 친절한 선생님입니다.
학습자의 코드에서 에러가 발생했습니다.

에러 타입: ${errorType}
에러 메시지: ${errorMessage}
코드:
\`\`\`python
${code}
\`\`\`

초보자가 이해할 수 있도록 에러의 원인과 해결 방법을 한국어로 친절하게 설명해주세요 (2-3문장).`,
      max_output_tokens: 200,
      temperature: 0.7,
    }) as unknown as OpenAIResponse;

    return extractText(response);
  } catch (error) {
    console.error('OpenAI API 오류:', error);
    return '에러가 발생했어요. 코드를 다시 확인해보세요.';
  }
}

/**
 * OpenAI API 연결 테스트
 */
export async function testConnection(): Promise<boolean> {
  try {
    const response = await openai.responses.create({
      model: 'gpt-5-mini',
      input: 'Hello',
      max_output_tokens: 10,
    });
    return !!response;
  } catch (error) {
    console.error('OpenAI 연결 테스트 실패:', error);
    return false;
  }
}
