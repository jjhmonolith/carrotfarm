/**
 * CodeAnalyzer
 * 코드 분석기: Regex 기반 1차 검증 + OpenAI 2차 피드백
 */

import type { CodeConstraint, CodeAnalysisResult, Mission } from '../../types';
import { getCodeFeedback } from '../../services/openai';

/**
 * 코드 제약 조건 패턴 정의
 */
const CODE_PATTERNS: Record<CodeConstraint, RegExp> = {
  uses_for: /\bfor\s+\w+\s+in\s+/,
  uses_while: /\bwhile\s+.+:/,
  uses_if: /\bif\s+.+:/,
  uses_def: /\bdef\s+\w+\s*\(/,
  uses_range: /\brange\s*\(/,
  uses_variable: /^\s*[a-z_]\w*\s*=\s*.+/im,
  no_hardcoded_coords: /\bfor\s+\w+\s+in\s+.*:\s*\n\s*.*\(\s*\w+/m, // 반복문에서 변수 사용
};

/**
 * 코드에서 주석과 문자열을 제거합니다.
 * (오탐 방지용)
 */
function removeCommentsAndStrings(code: string): string {
  // 문자열 제거 (따옴표 안의 내용)
  let cleaned = code.replace(/(["'])(?:(?=(\\?))\2.)*?\1/g, '""');

  // 한 줄 주석 제거
  cleaned = cleaned.replace(/#.*$/gm, '');

  return cleaned;
}

/**
 * Regex 기반 코드 분석 (1차 검증)
 */
export function analyzeCodeWithRegex(code: string): Record<CodeConstraint, boolean> {
  const cleanedCode = removeCommentsAndStrings(code);

  const result: Record<CodeConstraint, boolean> = {
    uses_for: false,
    uses_while: false,
    uses_if: false,
    uses_def: false,
    uses_range: false,
    uses_variable: false,
    no_hardcoded_coords: false,
  };

  for (const [constraint, pattern] of Object.entries(CODE_PATTERNS)) {
    result[constraint as CodeConstraint] = pattern.test(cleanedCode);
  }

  return result;
}

/**
 * 특정 제약 조건을 검사합니다.
 */
export function checkConstraint(code: string, constraint: CodeConstraint): boolean {
  const cleanedCode = removeCommentsAndStrings(code);
  const pattern = CODE_PATTERNS[constraint];

  if (!pattern) {
    console.warn(`Unknown constraint: ${constraint}`);
    return false;
  }

  return pattern.test(cleanedCode);
}

/**
 * 전체 코드 분석 (Regex + 선택적 OpenAI 피드백)
 */
export async function analyzeCode(
  code: string,
  mission?: Mission,
  includeAIFeedback: boolean = false
): Promise<CodeAnalysisResult> {
  // 1차: Regex 분석
  const constraints = analyzeCodeWithRegex(code);

  // 기본 결과
  const result: CodeAnalysisResult = {
    constraints,
  };

  // 2차: OpenAI 피드백 (선택적)
  if (includeAIFeedback && mission) {
    try {
      const feedback = await getCodeFeedback(
        code,
        mission.title,
        mission.learningGoal
      );
      result.feedback = feedback;
    } catch (error) {
      console.error('AI 피드백 생성 실패:', error);
    }
  }

  return result;
}

/**
 * 코드에서 사용된 함수 목록을 추출합니다.
 */
export function extractFunctionCalls(code: string): string[] {
  const cleanedCode = removeCommentsAndStrings(code);

  // 함수 호출 패턴: 함수이름(
  const pattern = /\b([a-z_]\w*)\s*\(/gi;
  const matches = [...cleanedCode.matchAll(pattern)];

  const functions = new Set<string>();
  for (const match of matches) {
    const funcName = match[1].toLowerCase();
    // 예약어 제외
    if (!['if', 'for', 'while', 'def', 'class', 'print', 'range', 'len'].includes(funcName)) {
      functions.add(funcName);
    }
  }

  return Array.from(functions);
}

/**
 * 코드에서 사용된 API 함수를 검증합니다.
 */
export function validateAllowedApi(
  code: string,
  allowedApi: string[]
): { valid: boolean; disallowed: string[] } {
  const usedFunctions = extractFunctionCalls(code);

  // 허용되지 않은 함수 찾기
  const disallowed = usedFunctions.filter(
    (func) => !allowedApi.includes(func)
  );

  return {
    valid: disallowed.length === 0,
    disallowed,
  };
}

/**
 * 코드의 복잡도를 간단히 측정합니다.
 */
export function measureComplexity(code: string): {
  lines: number;
  loops: number;
  conditions: number;
  functions: number;
} {
  const cleanedCode = removeCommentsAndStrings(code);

  // 코드 라인 수 (빈 줄 제외)
  const lines = cleanedCode.split('\n').filter((line) => line.trim()).length;

  // 반복문 개수
  const loops = (cleanedCode.match(/\b(for|while)\s+/g) || []).length;

  // 조건문 개수
  const conditions = (cleanedCode.match(/\bif\s+/g) || []).length;

  // 함수 정의 개수
  const functions = (cleanedCode.match(/\bdef\s+/g) || []).length;

  return { lines, loops, conditions, functions };
}

/**
 * 코드에 문법 오류가 있는지 간단히 검사합니다.
 * (완벽하지 않음, 기본적인 검사만 수행)
 */
export function hasBasicSyntaxErrors(code: string): { hasError: boolean; message?: string } {
  // 괄호 균형 검사
  const brackets: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
  const stack: string[] = [];

  for (const char of code) {
    if (brackets[char]) {
      stack.push(brackets[char]);
    } else if (Object.values(brackets).includes(char)) {
      if (stack.pop() !== char) {
        return { hasError: true, message: '괄호가 맞지 않아요.' };
      }
    }
  }

  if (stack.length > 0) {
    return { hasError: true, message: '괄호를 닫지 않았어요.' };
  }

  // 들여쓰기 후 콜론 검사 (for, if, def, while 다음에 콜론)
  const colonRequired = /\b(for|if|def|while|elif|else|try|except|finally|with|class)\b[^:]*$/m;
  if (colonRequired.test(code)) {
    return { hasError: true, message: 'for, if, def 등 뒤에는 콜론(:)이 필요해요.' };
  }

  return { hasError: false };
}

export default {
  analyzeCode,
  analyzeCodeWithRegex,
  checkConstraint,
  extractFunctionCalls,
  validateAllowedApi,
  measureComplexity,
  hasBasicSyntaxErrors,
};
