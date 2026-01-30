/**
 * Python 에러를 학습자 친화적인 한국어로 변환하는 유틸리티
 */

export interface TranslatedError {
  title: string;
  description: string;
  suggestion: string;
  originalError: string;
  lineNumber?: number;
}

interface ErrorPattern {
  pattern: RegExp;
  translate: (match: RegExpMatchArray, original: string) => Omit<TranslatedError, 'originalError'>;
}

// Python 표준 에러 패턴
const PYTHON_ERROR_PATTERNS: ErrorPattern[] = [
  // SyntaxError
  {
    pattern: /SyntaxError: invalid syntax/i,
    translate: () => ({
      title: '문법 오류',
      description: '코드에 문법 오류가 있어요. 괄호, 따옴표, 콜론 등을 확인해보세요.',
      suggestion: '힌트: print("hello") 처럼 괄호와 따옴표가 짝이 맞는지 확인하세요.',
    }),
  },
  {
    pattern: /SyntaxError: EOL while scanning string literal/i,
    translate: () => ({
      title: '문자열 오류',
      description: '따옴표가 닫히지 않았어요.',
      suggestion: '문자열은 "텍스트" 또는 \'텍스트\' 처럼 양쪽에 따옴표가 필요해요.',
    }),
  },
  {
    pattern: /SyntaxError: unexpected EOF while parsing/i,
    translate: () => ({
      title: '구문 미완성',
      description: '코드가 완성되지 않았어요. 괄호나 콜론이 빠진 것 같아요.',
      suggestion: '힌트: for, if, def 뒤에는 콜론(:)이 필요하고, 괄호는 꼭 닫아야 해요.',
    }),
  },
  {
    pattern: /SyntaxError: '([^']+)' was never closed/i,
    translate: (match) => ({
      title: '괄호 오류',
      description: `'${match[1]}' 괄호가 닫히지 않았어요.`,
      suggestion: '열린 괄호는 반드시 닫아야 해요. ( )  [ ]  { }',
    }),
  },

  // NameError
  {
    pattern: /NameError: name '(\w+)' is not defined/i,
    translate: (match) => ({
      title: '이름 오류',
      description: `'${match[1]}'라는 이름을 찾을 수 없어요.`,
      suggestion: `사용 가능한 함수: plant(), water(), harvest(), tick(). 오타가 있는지 확인해보세요.`,
    }),
  },

  // TypeError - 인자 관련
  {
    pattern: /TypeError: (\w+)\(\) missing (\d+) required positional argument/i,
    translate: (match) => ({
      title: '인자 부족',
      description: `'${match[1]}()' 함수에 필요한 값이 부족해요.`,
      suggestion: `예시: plant(0, 0, "carrot") - x좌표, y좌표, 작물이름이 필요해요.`,
    }),
  },
  {
    pattern: /TypeError: (\w+)\(\) takes (\d+) positional arguments? but (\d+)/i,
    translate: (match) => ({
      title: '인자 초과',
      description: `'${match[1]}()' 함수에 너무 많은 값을 넣었어요.`,
      suggestion: `이 함수는 ${match[2]}개의 값만 받을 수 있어요.`,
    }),
  },
  {
    pattern: /TypeError: '(\w+)' object is not callable/i,
    translate: (match) => ({
      title: '호출 오류',
      description: `'${match[1]}'는 함수가 아니라 호출할 수 없어요.`,
      suggestion: '변수와 함수 이름이 같지 않은지 확인해보세요.',
    }),
  },
  {
    pattern: /TypeError: unsupported operand type/i,
    translate: () => ({
      title: '타입 오류',
      description: '서로 다른 타입의 값을 연산하려고 했어요.',
      suggestion: '숫자와 문자열을 더하려면 str()이나 int()로 변환하세요.',
    }),
  },

  // IndentationError
  {
    pattern: /IndentationError: expected an indented block/i,
    translate: () => ({
      title: '들여쓰기 오류',
      description: 'for, if, def 다음 줄은 들여쓰기가 필요해요.',
      suggestion: '스페이스 4칸 또는 탭으로 들여쓰기하세요.',
    }),
  },
  {
    pattern: /IndentationError: unexpected indent/i,
    translate: () => ({
      title: '들여쓰기 오류',
      description: '예상치 못한 곳에서 들여쓰기가 있어요.',
      suggestion: '불필요한 공백을 제거하고 들여쓰기를 맞춰보세요.',
    }),
  },
  {
    pattern: /IndentationError/i,
    translate: () => ({
      title: '들여쓰기 오류',
      description: '코드의 들여쓰기(공백)가 잘못되었어요.',
      suggestion: 'Python에서는 같은 블록의 코드는 같은 만큼 들여써야 해요. 보통 스페이스 4칸을 사용해요.',
    }),
  },

  // ValueError
  {
    pattern: /ValueError: invalid literal for int\(\)/i,
    translate: () => ({
      title: '값 오류',
      description: '숫자로 변환할 수 없는 값이에요.',
      suggestion: 'int()에는 "123" 같은 숫자 문자열만 넣을 수 있어요.',
    }),
  },
  {
    pattern: /ValueError/i,
    translate: () => ({
      title: '값 오류',
      description: '함수에 잘못된 값을 넣었어요.',
      suggestion: '값의 타입이나 범위를 확인해보세요.',
    }),
  },

  // IndexError
  {
    pattern: /IndexError: list index out of range/i,
    translate: () => ({
      title: '인덱스 오류',
      description: '리스트 범위를 벗어났어요.',
      suggestion: '리스트의 길이를 확인하고, 인덱스가 0부터 시작함을 기억하세요.',
    }),
  },

  // KeyError
  {
    pattern: /KeyError: '([^']+)'/i,
    translate: (match) => ({
      title: '키 오류',
      description: `'${match[1]}' 키를 찾을 수 없어요.`,
      suggestion: '딕셔너리에 해당 키가 있는지 확인해보세요.',
    }),
  },

  // AttributeError
  {
    pattern: /AttributeError: '(\w+)' object has no attribute '(\w+)'/i,
    translate: (match) => ({
      title: '속성 오류',
      description: `'${match[1]}' 타입에는 '${match[2]}'라는 속성이 없어요.`,
      suggestion: '해당 타입에서 사용 가능한 메서드인지 확인해보세요.',
    }),
  },

  // ZeroDivisionError
  {
    pattern: /ZeroDivisionError/i,
    translate: () => ({
      title: '0으로 나눔 오류',
      description: '0으로 나눌 수 없어요.',
      suggestion: '나누기 전에 분모가 0이 아닌지 확인하세요.',
    }),
  },
];

// 농장 API 관련 에러
const FARM_API_ERRORS: ErrorPattern[] = [
  {
    pattern: /잘못된 좌표.*\((-?\d+),\s*(-?\d+)\)/,
    translate: (match) => ({
      title: '좌표 오류',
      description: `(${match[1]}, ${match[2]})는 농장 범위를 벗어났어요.`,
      suggestion: '농장은 5x5 크기예요. x와 y 모두 0~4 사이의 숫자를 사용하세요.',
    }),
  },
  {
    pattern: /범위를 벗어났습니다.*\((-?\d+),\s*(-?\d+)\)/,
    translate: (match) => ({
      title: '좌표 오류',
      description: `(${match[1]}, ${match[2]})는 농장 범위를 벗어났어요.`,
      suggestion: '농장은 5x5 크기예요. x와 y 모두 0~4 사이의 숫자를 사용하세요.',
    }),
  },
  {
    pattern: /이미 작물이 있습니다|already has a crop|이미 심어져/i,
    translate: () => ({
      title: '심기 실패',
      description: '이 칸에는 이미 작물이 심어져 있어요.',
      suggestion: '다른 빈 칸을 선택하거나, 먼저 수확(harvest)하세요.',
    }),
  },
  {
    pattern: /작물이 없습니다|no crop|비어 있습니다/i,
    translate: () => ({
      title: '작업 실패',
      description: '이 칸에는 작물이 없어서 작업할 수 없어요.',
      suggestion: '먼저 plant()로 작물을 심으세요.',
    }),
  },
  {
    pattern: /아직 수확할 수 없습니다|not ready|다 자라지 않았/i,
    translate: () => ({
      title: '수확 실패',
      description: '작물이 아직 다 자라지 않았어요.',
      suggestion: 'water()로 물을 주고 tick()으로 시간을 보내세요. 작물이 초록색이 되면 수확할 수 있어요.',
    }),
  },
  {
    pattern: /잘못된 작물|유효하지 않은 작물|invalid crop/i,
    translate: () => ({
      title: '작물 오류',
      description: '올바른 작물 이름이 아니에요.',
      suggestion: '사용 가능한 작물: "carrot"(당근), "potato"(감자), "corn"(옥수수)',
    }),
  },
];

/**
 * 에러 메시지에서 줄 번호를 추출합니다.
 */
function extractLineNumber(errorMessage: string): number | undefined {
  const lineMatch = errorMessage.match(/line (\d+)/i);
  if (lineMatch) {
    return parseInt(lineMatch[1], 10);
  }
  return undefined;
}

/**
 * Python 에러 메시지를 학습자 친화적인 한국어로 변환합니다.
 */
export function translateError(errorMessage: string): TranslatedError {
  // 1. 농장 API 에러 먼저 체크 (더 구체적)
  for (const { pattern, translate } of FARM_API_ERRORS) {
    const match = errorMessage.match(pattern);
    if (match) {
      const translated = translate(match, errorMessage);
      return {
        ...translated,
        originalError: errorMessage,
        lineNumber: extractLineNumber(errorMessage),
      };
    }
  }

  // 2. Python 표준 에러 체크
  for (const { pattern, translate } of PYTHON_ERROR_PATTERNS) {
    const match = errorMessage.match(pattern);
    if (match) {
      const translated = translate(match, errorMessage);
      return {
        ...translated,
        originalError: errorMessage,
        lineNumber: extractLineNumber(errorMessage),
      };
    }
  }

  // 3. 알 수 없는 에러
  return {
    title: '실행 오류',
    description: '코드 실행 중 문제가 발생했어요.',
    suggestion: '코드를 다시 확인하거나 초기화 버튼을 눌러보세요.',
    originalError: errorMessage,
    lineNumber: extractLineNumber(errorMessage),
  };
}

/**
 * 변환된 에러를 콘솔 표시용 문자열로 포맷팅합니다.
 */
export function formatErrorForConsole(error: TranslatedError): string {
  let message = `[${error.title}] ${error.description}`;
  if (error.lineNumber) {
    message += ` (${error.lineNumber}번째 줄)`;
  }
  message += `\n${error.suggestion}`;
  return message;
}
