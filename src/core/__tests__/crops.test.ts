import { describe, it, expect } from 'vitest';
import { CROPS, getCropDefinition, getCropEmoji } from '../crops';

describe('Crops', () => {
  describe('CROPS 상수', () => {
    it('세 가지 작물이 정의되어 있다', () => {
      expect(Object.keys(CROPS)).toHaveLength(3);
      expect(CROPS.carrot).toBeDefined();
      expect(CROPS.potato).toBeDefined();
      expect(CROPS.corn).toBeDefined();
    });

    it('당근(carrot) 정의가 올바르다', () => {
      expect(CROPS.carrot.id).toBe('carrot');
      expect(CROPS.carrot.name).toBe('당근');
      expect(CROPS.carrot.maxStage).toBe(3);
      expect(CROPS.carrot.waterPerStage).toBe(1);
      expect(CROPS.carrot.ticksPerStage).toBe(1);
      expect(CROPS.carrot.emoji).toBe('🥕');
    });

    it('감자(potato) 정의가 올바르다', () => {
      expect(CROPS.potato.id).toBe('potato');
      expect(CROPS.potato.name).toBe('감자');
      expect(CROPS.potato.maxStage).toBe(4);
      expect(CROPS.potato.waterPerStage).toBe(1);
      expect(CROPS.potato.ticksPerStage).toBe(2);
      expect(CROPS.potato.emoji).toBe('🥔');
    });

    it('옥수수(corn) 정의가 올바르다', () => {
      expect(CROPS.corn.id).toBe('corn');
      expect(CROPS.corn.name).toBe('옥수수');
      expect(CROPS.corn.maxStage).toBe(5);
      expect(CROPS.corn.waterPerStage).toBe(2);
      expect(CROPS.corn.ticksPerStage).toBe(2);
      expect(CROPS.corn.emoji).toBe('🌽');
    });
  });

  describe('getCropDefinition', () => {
    it('작물 타입으로 정의를 가져온다', () => {
      const carrot = getCropDefinition('carrot');
      expect(carrot.name).toBe('당근');
      expect(carrot.maxStage).toBe(3);

      const potato = getCropDefinition('potato');
      expect(potato.name).toBe('감자');

      const corn = getCropDefinition('corn');
      expect(corn.name).toBe('옥수수');
    });
  });

  describe('getCropEmoji', () => {
    it('stage 0에서는 씨앗 이모지를 반환한다', () => {
      expect(getCropEmoji('carrot', 0, 3)).toBe('🌱');
      expect(getCropEmoji('potato', 0, 4)).toBe('🌱');
      expect(getCropEmoji('corn', 0, 5)).toBe('🌱');
    });

    it('성장 중에는 새싹 이모지를 반환한다', () => {
      expect(getCropEmoji('carrot', 1, 3)).toBe('🌿');
      expect(getCropEmoji('carrot', 2, 3)).toBe('🌿');
      expect(getCropEmoji('potato', 1, 4)).toBe('🌿');
      expect(getCropEmoji('corn', 3, 5)).toBe('🌿');
    });

    it('최대 단계에서는 작물 이모지를 반환한다', () => {
      expect(getCropEmoji('carrot', 3, 3)).toBe('🥕');
      expect(getCropEmoji('potato', 4, 4)).toBe('🥔');
      expect(getCropEmoji('corn', 5, 5)).toBe('🌽');
    });
  });
});
