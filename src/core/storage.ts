import type { FarmGrid, CropType } from '../types';

const STORAGE_KEY = 'carrotfarm_save';
const CURRENT_VERSION = 1;

export interface SaveData {
  version: number;
  savedAt: string;
  farm: FarmGrid;
  inventory: Record<CropType, number>;
  currentTick: number;
}

/**
 * 농장 상태를 localStorage에 저장
 */
export function saveFarm(
  farm: FarmGrid,
  inventory: Record<CropType, number>,
  currentTick: number
): boolean {
  try {
    const saveData: SaveData = {
      version: CURRENT_VERSION,
      savedAt: new Date().toISOString(),
      farm,
      inventory,
      currentTick,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
    return true;
  } catch (error) {
    console.error('저장 실패:', error);
    return false;
  }
}

/**
 * localStorage에서 농장 상태 불러오기
 */
export function loadFarm(): SaveData | null {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return null;

    const saveData = JSON.parse(data) as SaveData;

    // 버전 검증 (향후 마이그레이션 로직 추가 가능)
    if (saveData.version !== CURRENT_VERSION) {
      console.warn('저장 데이터 버전이 다릅니다.');
    }

    return saveData;
  } catch (error) {
    console.error('불러오기 실패:', error);
    return null;
  }
}

/**
 * 저장 데이터 존재 여부 확인
 */
export function hasSaveData(): boolean {
  return localStorage.getItem(STORAGE_KEY) !== null;
}

/**
 * 저장 데이터 삭제
 */
export function clearSaveData(): void {
  localStorage.removeItem(STORAGE_KEY);
}
