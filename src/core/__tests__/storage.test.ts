import { describe, it, expect, beforeEach, vi } from 'vitest';
import { saveFarm, loadFarm, hasSaveData, clearSaveData } from '../storage';
import { createFarm, plant, water, tick } from '../farm';

// localStorage 모킹
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

vi.stubGlobal('localStorage', localStorageMock);

describe('Storage', () => {
  beforeEach(() => {
    localStorageMock.clear();
  });

  describe('saveFarm', () => {
    it('농장 상태를 저장할 수 있다', () => {
      const farm = createFarm();
      const inventory = { carrot: 5, potato: 3, corn: 0 };

      const result = saveFarm(farm, inventory, 10);

      expect(result).toBe(true);
      expect(localStorage.getItem('carrotfarm_save')).not.toBeNull();
    });

    it('작물이 심어진 농장을 저장할 수 있다', () => {
      const farm = createFarm();
      plant(farm, 0, 0, 'carrot');
      water(farm, 0, 0);
      tick(farm);

      const inventory = { carrot: 0, potato: 0, corn: 0 };
      const result = saveFarm(farm, inventory, 5);

      expect(result).toBe(true);

      const saved = JSON.parse(localStorage.getItem('carrotfarm_save')!);
      expect(saved.farm[0][0].cropType).toBe('carrot');
      expect(saved.farm[0][0].growthStage).toBe(1);
    });
  });

  describe('loadFarm', () => {
    it('저장된 데이터를 불러올 수 있다', () => {
      const farm = createFarm();
      const inventory = { carrot: 5, potato: 3, corn: 0 };
      saveFarm(farm, inventory, 10);

      const loaded = loadFarm();

      expect(loaded).not.toBeNull();
      expect(loaded?.inventory.carrot).toBe(5);
      expect(loaded?.inventory.potato).toBe(3);
      expect(loaded?.currentTick).toBe(10);
    });

    it('저장된 농장 상태가 올바르게 복원된다', () => {
      const farm = createFarm();
      plant(farm, 2, 2, 'potato');
      water(farm, 2, 2);
      tick(farm);

      saveFarm(farm, { carrot: 0, potato: 0, corn: 0 }, 1);

      const loaded = loadFarm();

      expect(loaded?.farm[2][2].cropType).toBe('potato');
      expect(loaded?.farm[2][2].state).toBe('growing');
      expect(loaded?.farm[2][2].growthStage).toBe(1);
    });

    it('저장된 데이터가 없으면 null을 반환한다', () => {
      const loaded = loadFarm();

      expect(loaded).toBeNull();
    });

    it('버전 정보가 포함되어 있다', () => {
      const farm = createFarm();
      saveFarm(farm, { carrot: 0, potato: 0, corn: 0 }, 0);

      const loaded = loadFarm();

      expect(loaded?.version).toBe(1);
    });

    it('저장 시간이 포함되어 있다', () => {
      const farm = createFarm();
      saveFarm(farm, { carrot: 0, potato: 0, corn: 0 }, 0);

      const loaded = loadFarm();

      expect(loaded?.savedAt).toBeDefined();
      expect(new Date(loaded!.savedAt).getTime()).not.toBeNaN();
    });
  });

  describe('hasSaveData', () => {
    it('저장 데이터가 없으면 false를 반환한다', () => {
      expect(hasSaveData()).toBe(false);
    });

    it('저장 데이터가 있으면 true를 반환한다', () => {
      saveFarm(createFarm(), { carrot: 0, potato: 0, corn: 0 }, 0);

      expect(hasSaveData()).toBe(true);
    });
  });

  describe('clearSaveData', () => {
    it('저장 데이터를 삭제할 수 있다', () => {
      saveFarm(createFarm(), { carrot: 0, potato: 0, corn: 0 }, 0);
      expect(hasSaveData()).toBe(true);

      clearSaveData();

      expect(hasSaveData()).toBe(false);
    });

    it('저장 데이터가 없어도 에러가 발생하지 않는다', () => {
      expect(() => clearSaveData()).not.toThrow();
    });
  });
});
