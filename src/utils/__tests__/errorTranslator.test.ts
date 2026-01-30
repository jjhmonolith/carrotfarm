import { describe, it, expect } from 'vitest';
import { translateError, formatErrorForConsole, type TranslatedError } from '../errorTranslator';

describe('errorTranslator', () => {
  describe('translateError - Python 표준 에러', () => {
    it('SyntaxError: invalid syntax를 한국어로 변환한다', () => {
      const result = translateError('SyntaxError: invalid syntax');
      expect(result.title).toBe('문법 오류');
      expect(result.suggestion).toContain('괄호');
    });

    it('SyntaxError: EOL while scanning string literal를 변환한다', () => {
      const result = translateError('SyntaxError: EOL while scanning string literal');
      expect(result.title).toBe('문자열 오류');
      expect(result.description).toContain('따옴표');
    });

    it('SyntaxError: unexpected EOF while parsing를 변환한다', () => {
      const result = translateError('SyntaxError: unexpected EOF while parsing');
      expect(result.title).toBe('구문 미완성');
    });

    it('NameError에서 변수명을 추출한다', () => {
      const result = translateError("NameError: name 'plnat' is not defined");
      expect(result.title).toBe('이름 오류');
      expect(result.description).toContain('plnat');
      expect(result.suggestion).toContain('plant()');
    });

    it('TypeError: missing argument를 변환한다', () => {
      const result = translateError("TypeError: plant() missing 2 required positional argument");
      expect(result.title).toBe('인자 부족');
      expect(result.description).toContain('plant()');
    });

    it('TypeError: takes X positional arguments를 변환한다', () => {
      const result = translateError("TypeError: water() takes 2 positional arguments but 5 were given");
      expect(result.title).toBe('인자 초과');
      expect(result.suggestion).toContain('2');
    });

    it('IndentationError: expected an indented block를 변환한다', () => {
      const result = translateError('IndentationError: expected an indented block');
      expect(result.title).toBe('들여쓰기 오류');
      expect(result.description).toContain('들여쓰기');
    });

    it('IndentationError: unexpected indent를 변환한다', () => {
      const result = translateError('IndentationError: unexpected indent');
      expect(result.title).toBe('들여쓰기 오류');
    });

    it('ValueError를 변환한다', () => {
      const result = translateError('ValueError: invalid literal for int()');
      expect(result.title).toBe('값 오류');
    });

    it('IndexError를 변환한다', () => {
      const result = translateError('IndexError: list index out of range');
      expect(result.title).toBe('인덱스 오류');
      expect(result.suggestion).toContain('0부터');
    });

    it('KeyError에서 키 이름을 추출한다', () => {
      const result = translateError("KeyError: 'mykey'");
      expect(result.title).toBe('키 오류');
      expect(result.description).toContain('mykey');
    });

    it('AttributeError에서 타입과 속성을 추출한다', () => {
      const result = translateError("AttributeError: 'str' object has no attribute 'append'");
      expect(result.title).toBe('속성 오류');
      expect(result.description).toContain('str');
      expect(result.description).toContain('append');
    });

    it('ZeroDivisionError를 변환한다', () => {
      const result = translateError('ZeroDivisionError: division by zero');
      expect(result.title).toBe('0으로 나눔 오류');
    });
  });

  describe('translateError - 줄 번호 추출', () => {
    it('에러 메시지에서 줄 번호를 추출한다', () => {
      const result = translateError('SyntaxError: invalid syntax\n  File "<string>", line 5');
      expect(result.lineNumber).toBe(5);
    });

    it('줄 번호가 없으면 undefined를 반환한다', () => {
      const result = translateError('SyntaxError: invalid syntax');
      expect(result.lineNumber).toBeUndefined();
    });

    it('여러 줄의 에러 메시지에서도 줄 번호를 추출한다', () => {
      const result = translateError(`Traceback (most recent call last):
  File "<exec>", line 10, in <module>
NameError: name 'undefined_var' is not defined`);
      expect(result.lineNumber).toBe(10);
    });
  });

  describe('translateError - 농장 API 에러', () => {
    it('잘못된 좌표 에러를 변환한다', () => {
      const result = translateError('잘못된 좌표입니다: (10, 5)');
      expect(result.title).toBe('좌표 오류');
      expect(result.description).toContain('10');
      expect(result.description).toContain('5');
      expect(result.suggestion).toContain('0~4');
    });

    it('범위를 벗어난 좌표 에러를 변환한다', () => {
      const result = translateError('범위를 벗어났습니다: (-1, 3)');
      expect(result.title).toBe('좌표 오류');
      expect(result.description).toContain('-1');
    });

    it('이미 작물이 있는 경우 에러를 변환한다', () => {
      const result = translateError('(0, 0)에는 이미 작물이 있습니다.');
      expect(result.title).toBe('심기 실패');
      expect(result.suggestion).toContain('harvest');
    });

    it('작물이 없는 경우 에러를 변환한다', () => {
      const result = translateError('(0, 0)에는 작물이 없습니다.');
      expect(result.title).toBe('작업 실패');
      expect(result.suggestion).toContain('plant()');
    });

    it('아직 수확할 수 없는 경우 에러를 변환한다', () => {
      const result = translateError('아직 수확할 수 없습니다. 작물이 다 자라지 않았습니다.');
      expect(result.title).toBe('수확 실패');
      expect(result.suggestion).toContain('water()');
      expect(result.suggestion).toContain('tick()');
    });

    it('잘못된 작물 이름 에러를 변환한다', () => {
      const result = translateError('잘못된 작물 이름입니다: tomato');
      expect(result.title).toBe('작물 오류');
      expect(result.suggestion).toContain('carrot');
      expect(result.suggestion).toContain('potato');
      expect(result.suggestion).toContain('corn');
    });
  });

  describe('translateError - 알 수 없는 에러', () => {
    it('패턴에 매칭되지 않는 에러는 기본 메시지를 반환한다', () => {
      const result = translateError('Some unknown error occurred');
      expect(result.title).toBe('실행 오류');
      expect(result.originalError).toBe('Some unknown error occurred');
    });

    it('원본 에러 메시지를 항상 보존한다', () => {
      const originalError = "NameError: name 'test' is not defined";
      const result = translateError(originalError);
      expect(result.originalError).toBe(originalError);
    });
  });

  describe('formatErrorForConsole', () => {
    it('기본 포맷으로 변환한다', () => {
      const error: TranslatedError = {
        title: '테스트 오류',
        description: '테스트 설명입니다.',
        suggestion: '테스트 힌트입니다.',
        originalError: 'test error',
      };
      const formatted = formatErrorForConsole(error);
      expect(formatted).toContain('[테스트 오류]');
      expect(formatted).toContain('테스트 설명입니다.');
      expect(formatted).toContain('테스트 힌트입니다.');
    });

    it('줄 번호가 있으면 포함한다', () => {
      const error: TranslatedError = {
        title: '테스트 오류',
        description: '테스트 설명입니다.',
        suggestion: '테스트 힌트입니다.',
        originalError: 'test error',
        lineNumber: 5,
      };
      const formatted = formatErrorForConsole(error);
      expect(formatted).toContain('5번째 줄');
    });

    it('줄 번호가 없으면 포함하지 않는다', () => {
      const error: TranslatedError = {
        title: '테스트 오류',
        description: '테스트 설명입니다.',
        suggestion: '테스트 힌트입니다.',
        originalError: 'test error',
      };
      const formatted = formatErrorForConsole(error);
      expect(formatted).not.toContain('번째 줄');
    });
  });
});
