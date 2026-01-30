import { describe, it, expect, beforeEach } from 'vitest';
import { createFarm, plant, water, harvest, tick, getCell, cloneFarm } from '../farm';
import type { FarmGrid } from '../../types';

describe('Farm Simulation', () => {
  let farm: FarmGrid;

  beforeEach(() => {
    farm = createFarm();
  });

  describe('createFarm', () => {
    it('5x5 그리드를 생성한다', () => {
      expect(farm.length).toBe(5);
      expect(farm[0].length).toBe(5);
    });

    it('모든 셀이 빈 상태로 초기화된다', () => {
      for (let y = 0; y < 5; y++) {
        for (let x = 0; x < 5; x++) {
          expect(farm[y][x].state).toBe('empty');
          expect(farm[y][x].cropType).toBeNull();
        }
      }
    });

    it('좌표가 올바르게 설정된다', () => {
      expect(farm[0][0].x).toBe(0);
      expect(farm[0][0].y).toBe(0);
      expect(farm[2][3].x).toBe(3);
      expect(farm[2][3].y).toBe(2);
    });
  });

  describe('getCell', () => {
    it('유효한 좌표에서 셀을 반환한다', () => {
      const cell = getCell(farm, 2, 3);
      expect(cell).not.toBeNull();
      expect(cell?.x).toBe(2);
      expect(cell?.y).toBe(3);
    });

    it('유효하지 않은 좌표에서 null을 반환한다', () => {
      expect(getCell(farm, -1, 0)).toBeNull();
      expect(getCell(farm, 0, -1)).toBeNull();
      expect(getCell(farm, 5, 0)).toBeNull();
      expect(getCell(farm, 0, 5)).toBeNull();
    });
  });

  describe('cloneFarm', () => {
    it('농장을 깊은 복사한다', () => {
      plant(farm, 0, 0, 'carrot');
      const cloned = cloneFarm(farm);

      expect(cloned[0][0].cropType).toBe('carrot');

      // 원본 변경이 복사본에 영향을 주지 않음
      farm[0][0].waterLevel = 100;
      expect(cloned[0][0].waterLevel).toBe(0);
    });
  });

  describe('Planting Rules', () => {
    it('빈 셀에 작물을 심을 수 있다', () => {
      const result = plant(farm, 0, 0, 'carrot');

      expect(result.success).toBe(true);
      expect(farm[0][0].state).toBe('planted');
      expect(farm[0][0].cropType).toBe('carrot');
      expect(farm[0][0].growthStage).toBe(0);
    });

    it('이미 심어진 셀에는 심을 수 없다', () => {
      plant(farm, 0, 0, 'carrot');
      const result = plant(farm, 0, 0, 'potato');

      expect(result.success).toBe(false);
      expect(result.reason).toBe('cell_not_empty');
      expect(farm[0][0].cropType).toBe('carrot');
    });

    it('유효하지 않은 좌표에는 심을 수 없다', () => {
      const result = plant(farm, 10, 10, 'carrot');

      expect(result.success).toBe(false);
      expect(result.reason).toBe('invalid_coord');
    });

    it('음수 좌표에는 심을 수 없다', () => {
      const result = plant(farm, -1, 0, 'carrot');

      expect(result.success).toBe(false);
      expect(result.reason).toBe('invalid_coord');
    });

    it('각 작물 타입별로 올바른 maxStage가 설정된다', () => {
      plant(farm, 0, 0, 'carrot');
      plant(farm, 1, 0, 'potato');
      plant(farm, 2, 0, 'corn');

      expect(farm[0][0].maxStage).toBe(3); // carrot
      expect(farm[0][1].maxStage).toBe(4); // potato
      expect(farm[0][2].maxStage).toBe(5); // corn
    });
  });

  describe('Watering Rules', () => {
    it('심어진 작물에 물을 줄 수 있다', () => {
      plant(farm, 0, 0, 'carrot');
      const result = water(farm, 0, 0);

      expect(result.success).toBe(true);
      expect(farm[0][0].waterLevel).toBe(1);
    });

    it('빈 셀에는 물을 줄 수 없다', () => {
      const result = water(farm, 0, 0);

      expect(result.success).toBe(false);
      expect(result.reason).toBe('no_crop');
    });

    it('ready 상태의 작물에는 물을 줄 수 없다', () => {
      plant(farm, 0, 0, 'carrot');
      // 당근: maxStage=3, waterPerStage=1
      for (let i = 0; i < 3; i++) {
        water(farm, 0, 0);
        tick(farm);
      }
      expect(farm[0][0].state).toBe('ready');

      const result = water(farm, 0, 0);
      expect(result.success).toBe(false);
      expect(result.reason).toBe('already_ready');
    });

    it('여러 번 물을 주면 waterLevel이 누적된다', () => {
      plant(farm, 0, 0, 'carrot');
      water(farm, 0, 0);
      water(farm, 0, 0);
      water(farm, 0, 0);

      expect(farm[0][0].waterLevel).toBe(3);
    });

    it('유효하지 않은 좌표에는 물을 줄 수 없다', () => {
      const result = water(farm, 10, 10);

      expect(result.success).toBe(false);
      expect(result.reason).toBe('invalid_coord');
    });
  });

  describe('Growth Progression', () => {
    it('물이 충분하면 tick으로 성장한다', () => {
      plant(farm, 0, 0, 'carrot');
      water(farm, 0, 0);
      tick(farm);

      expect(farm[0][0].growthStage).toBe(1);
      expect(farm[0][0].state).toBe('growing');
    });

    it('물이 부족하면 성장하지 않는다', () => {
      plant(farm, 0, 0, 'carrot');
      tick(farm);

      expect(farm[0][0].growthStage).toBe(0);
      expect(farm[0][0].state).toBe('planted');
    });

    it('성장 후 물이 소비된다', () => {
      plant(farm, 0, 0, 'carrot');
      water(farm, 0, 0);
      water(farm, 0, 0);
      tick(farm);

      // 물 1 소비되어 1 남음
      expect(farm[0][0].waterLevel).toBe(1);
    });

    it('최대 단계 도달 시 ready 상태가 된다', () => {
      plant(farm, 0, 0, 'carrot'); // maxStage: 3

      for (let i = 0; i < 3; i++) {
        water(farm, 0, 0);
        tick(farm);
      }

      expect(farm[0][0].growthStage).toBe(3);
      expect(farm[0][0].state).toBe('ready');
    });

    it('당근(carrot) 전체 성장 사이클: 3단계', () => {
      plant(farm, 0, 0, 'carrot');

      // Stage 0 -> 1
      water(farm, 0, 0);
      tick(farm);
      expect(farm[0][0].growthStage).toBe(1);

      // Stage 1 -> 2
      water(farm, 0, 0);
      tick(farm);
      expect(farm[0][0].growthStage).toBe(2);

      // Stage 2 -> 3 (ready)
      water(farm, 0, 0);
      tick(farm);
      expect(farm[0][0].growthStage).toBe(3);
      expect(farm[0][0].state).toBe('ready');
    });

    it('옥수수(corn) 전체 성장 사이클: 5단계, 물 2 필요', () => {
      plant(farm, 0, 0, 'corn'); // waterPerStage: 2

      for (let i = 0; i < 5; i++) {
        water(farm, 0, 0);
        water(farm, 0, 0); // 옥수수는 물 2 필요
        tick(farm);
      }

      expect(farm[0][0].growthStage).toBe(5);
      expect(farm[0][0].state).toBe('ready');
    });

    it('다중 tick 처리', () => {
      plant(farm, 0, 0, 'carrot');
      water(farm, 0, 0);
      water(farm, 0, 0);
      water(farm, 0, 0);

      const result = tick(farm, 3);

      expect(result.success).toBe(true);
      expect(farm[0][0].growthStage).toBe(3);
      expect(farm[0][0].state).toBe('ready');
    });

    it('여러 작물이 동시에 성장한다', () => {
      plant(farm, 0, 0, 'carrot');
      plant(farm, 1, 0, 'carrot');

      water(farm, 0, 0);
      water(farm, 1, 0);
      tick(farm);

      expect(farm[0][0].growthStage).toBe(1);
      expect(farm[0][1].growthStage).toBe(1);
    });
  });

  describe('Harvest Rules', () => {
    it('ready 상태에서 수확할 수 있다', () => {
      plant(farm, 0, 0, 'carrot');
      for (let i = 0; i < 3; i++) {
        water(farm, 0, 0);
        tick(farm);
      }

      const result = harvest(farm, 0, 0);

      expect(result.success).toBe(true);
      expect(farm[0][0].state).toBe('empty');
      expect(farm[0][0].cropType).toBeNull();
    });

    it('planted 상태에서는 수확할 수 없다', () => {
      plant(farm, 0, 0, 'carrot');
      const result = harvest(farm, 0, 0);

      expect(result.success).toBe(false);
      expect(result.reason).toBe('not_ready');
    });

    it('growing 상태에서는 수확할 수 없다', () => {
      plant(farm, 0, 0, 'carrot');
      water(farm, 0, 0);
      tick(farm);
      expect(farm[0][0].state).toBe('growing');

      const result = harvest(farm, 0, 0);

      expect(result.success).toBe(false);
      expect(result.reason).toBe('not_ready');
    });

    it('빈 셀에서는 수확할 수 없다', () => {
      const result = harvest(farm, 0, 0);

      expect(result.success).toBe(false);
      expect(result.reason).toBe('not_ready');
    });

    it('수확 후 셀이 초기화된다', () => {
      plant(farm, 0, 0, 'carrot');
      for (let i = 0; i < 3; i++) {
        water(farm, 0, 0);
        tick(farm);
      }
      harvest(farm, 0, 0);

      expect(farm[0][0].state).toBe('empty');
      expect(farm[0][0].cropType).toBeNull();
      expect(farm[0][0].growthStage).toBe(0);
      expect(farm[0][0].waterLevel).toBe(0);
      expect(farm[0][0].maxStage).toBe(0);
    });

    it('유효하지 않은 좌표에서는 수확할 수 없다', () => {
      const result = harvest(farm, 10, 10);

      expect(result.success).toBe(false);
      expect(result.reason).toBe('invalid_coord');
    });
  });
});
