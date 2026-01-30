import { describe, it, expect } from 'vitest';
import {
  CODE_EXAMPLES,
  DEFAULT_EXAMPLE,
  getExamplesByDifficulty,
  getExampleById,
  getDifficultyLabel,
  getDifficultyColor,
} from '../examples';

describe('Code Examples', () => {
  describe('CODE_EXAMPLES 데이터', () => {
    it('예제가 최소 5개 이상 있다', () => {
      expect(CODE_EXAMPLES.length).toBeGreaterThanOrEqual(5);
    });

    it('모든 예제에 필수 필드가 있다', () => {
      CODE_EXAMPLES.forEach((example) => {
        expect(example.id).toBeTruthy();
        expect(example.title).toBeTruthy();
        expect(example.description).toBeTruthy();
        expect(example.code).toBeTruthy();
        expect(['beginner', 'intermediate', 'advanced']).toContain(example.difficulty);
        expect(Array.isArray(example.learningPoints)).toBe(true);
        expect(example.learningPoints.length).toBeGreaterThan(0);
      });
    });

    it('예제 ID가 고유하다', () => {
      const ids = CODE_EXAMPLES.map((ex) => ex.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });

    it('모든 예제 코드가 비어있지 않다', () => {
      CODE_EXAMPLES.forEach((example) => {
        expect(example.code.trim().length).toBeGreaterThan(0);
      });
    });
  });

  describe('DEFAULT_EXAMPLE', () => {
    it('기본 예제가 존재한다', () => {
      expect(DEFAULT_EXAMPLE).toBeTruthy();
    });

    it('기본 예제가 CODE_EXAMPLES에 포함되어 있다', () => {
      expect(CODE_EXAMPLES).toContain(DEFAULT_EXAMPLE);
    });

    it('기본 예제의 코드가 유효하다', () => {
      expect(DEFAULT_EXAMPLE.code).toBeTruthy();
      expect(DEFAULT_EXAMPLE.code.length).toBeGreaterThan(0);
    });
  });

  describe('getExamplesByDifficulty', () => {
    it('기초 난이도 예제가 있다', () => {
      const beginnerExamples = getExamplesByDifficulty('beginner');
      expect(beginnerExamples.length).toBeGreaterThan(0);
      beginnerExamples.forEach((ex) => {
        expect(ex.difficulty).toBe('beginner');
      });
    });

    it('중급 난이도 예제가 있다', () => {
      const intermediateExamples = getExamplesByDifficulty('intermediate');
      expect(intermediateExamples.length).toBeGreaterThan(0);
      intermediateExamples.forEach((ex) => {
        expect(ex.difficulty).toBe('intermediate');
      });
    });

    it('고급 난이도 예제가 있다', () => {
      const advancedExamples = getExamplesByDifficulty('advanced');
      expect(advancedExamples.length).toBeGreaterThan(0);
      advancedExamples.forEach((ex) => {
        expect(ex.difficulty).toBe('advanced');
      });
    });

    it('모든 난이도의 예제 합이 전체 예제 수와 같다', () => {
      const beginner = getExamplesByDifficulty('beginner');
      const intermediate = getExamplesByDifficulty('intermediate');
      const advanced = getExamplesByDifficulty('advanced');
      expect(beginner.length + intermediate.length + advanced.length).toBe(CODE_EXAMPLES.length);
    });
  });

  describe('getExampleById', () => {
    it('존재하는 ID로 예제를 찾을 수 있다', () => {
      const firstExample = CODE_EXAMPLES[0];
      const found = getExampleById(firstExample.id);
      expect(found).toBe(firstExample);
    });

    it('존재하지 않는 ID는 undefined를 반환한다', () => {
      const found = getExampleById('non-existent-id');
      expect(found).toBeUndefined();
    });

    it('모든 예제를 ID로 찾을 수 있다', () => {
      CODE_EXAMPLES.forEach((example) => {
        const found = getExampleById(example.id);
        expect(found).toBe(example);
      });
    });
  });

  describe('getDifficultyLabel', () => {
    it('beginner를 "기초"로 변환한다', () => {
      expect(getDifficultyLabel('beginner')).toBe('기초');
    });

    it('intermediate를 "중급"으로 변환한다', () => {
      expect(getDifficultyLabel('intermediate')).toBe('중급');
    });

    it('advanced를 "고급"으로 변환한다', () => {
      expect(getDifficultyLabel('advanced')).toBe('고급');
    });
  });

  describe('getDifficultyColor', () => {
    it('beginner는 초록색 클래스를 반환한다', () => {
      expect(getDifficultyColor('beginner')).toContain('green');
    });

    it('intermediate는 노란색 클래스를 반환한다', () => {
      expect(getDifficultyColor('intermediate')).toContain('yellow');
    });

    it('advanced는 빨간색 클래스를 반환한다', () => {
      expect(getDifficultyColor('advanced')).toContain('red');
    });
  });
});
