import type { Cell, CropType, FarmGrid, ActionResult } from '../types';
import { getCropDefinition } from './crops';

const GRID_SIZE = 5;

// 빈 셀 생성
function createEmptyCell(x: number, y: number): Cell {
  return {
    x,
    y,
    state: 'empty',
    cropType: null,
    growthStage: 0,
    waterLevel: 0,
    maxStage: 0,
  };
}

// 5x5 농장 그리드 초기화
export function createFarm(): FarmGrid {
  const grid: FarmGrid = [];
  for (let y = 0; y < GRID_SIZE; y++) {
    const row: Cell[] = [];
    for (let x = 0; x < GRID_SIZE; x++) {
      row.push(createEmptyCell(x, y));
    }
    grid.push(row);
  }
  return grid;
}

// 좌표 유효성 검사
function isValidCoord(x: number, y: number): boolean {
  return x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE;
}

// 셀 가져오기
export function getCell(farm: FarmGrid, x: number, y: number): Cell | null {
  if (!isValidCoord(x, y)) return null;
  return farm[y][x];
}

// 작물 심기
export function plant(farm: FarmGrid, x: number, y: number, cropType: CropType): ActionResult {
  if (!isValidCoord(x, y)) {
    return { success: false, message: `잘못된 좌표입니다: (${x}, ${y})`, reason: 'invalid_coord' };
  }

  const cell = farm[y][x];
  if (cell.state !== 'empty') {
    return { success: false, message: `(${x}, ${y})에는 이미 작물이 있습니다.`, reason: 'cell_not_empty' };
  }

  const cropDef = getCropDefinition(cropType);
  cell.state = 'planted';
  cell.cropType = cropType;
  cell.growthStage = 0;
  cell.waterLevel = 0;
  cell.maxStage = cropDef.maxStage;

  return { success: true, message: `${cropDef.name}을(를) (${x}, ${y})에 심었습니다.` };
}

// 물 주기
export function water(farm: FarmGrid, x: number, y: number): ActionResult {
  if (!isValidCoord(x, y)) {
    return { success: false, message: `잘못된 좌표입니다: (${x}, ${y})`, reason: 'invalid_coord' };
  }

  const cell = farm[y][x];
  if (cell.state === 'empty') {
    return { success: false, message: `(${x}, ${y})에는 작물이 없습니다.`, reason: 'no_crop' };
  }

  if (cell.state === 'ready') {
    return { success: false, message: `(${x}, ${y})의 작물은 이미 수확 준비가 되었습니다.`, reason: 'already_ready' };
  }

  cell.waterLevel += 1;
  return { success: true, message: `(${x}, ${y})에 물을 주었습니다. (물: ${cell.waterLevel})` };
}

// 수확
export function harvest(farm: FarmGrid, x: number, y: number): ActionResult {
  if (!isValidCoord(x, y)) {
    return { success: false, message: `잘못된 좌표입니다: (${x}, ${y})`, reason: 'invalid_coord' };
  }

  const cell = farm[y][x];
  if (cell.state !== 'ready') {
    return { success: false, message: `(${x}, ${y})의 작물은 아직 수확할 수 없습니다.`, reason: 'not_ready' };
  }

  const cropType = cell.cropType!;
  const cropDef = getCropDefinition(cropType);

  // 셀 초기화
  cell.state = 'empty';
  cell.cropType = null;
  cell.growthStage = 0;
  cell.waterLevel = 0;
  cell.maxStage = 0;

  return { success: true, message: `${cropDef.name}을(를) 수확했습니다!` };
}

// 시간 경과 (tick)
export function tick(farm: FarmGrid, count: number = 1): ActionResult {
  let growthCount = 0;
  let readyCount = 0;

  for (let t = 0; t < count; t++) {
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        const cell = farm[y][x];

        if (cell.state === 'planted' || cell.state === 'growing') {
          if (cell.cropType) {
            const cropDef = getCropDefinition(cell.cropType);

            // 물이 충분하면 성장
            if (cell.waterLevel >= cropDef.waterPerStage) {
              cell.waterLevel -= cropDef.waterPerStage;
              cell.growthStage += 1;
              growthCount++;

              // 최대 성장 단계 도달
              if (cell.growthStage >= cell.maxStage) {
                cell.state = 'ready';
                readyCount++;
              } else {
                cell.state = 'growing';
              }
            }
          }
        }
      }
    }
  }

  const messages: string[] = [];
  if (growthCount > 0) messages.push(`${growthCount}개 작물이 성장했습니다.`);
  if (readyCount > 0) messages.push(`${readyCount}개 작물이 수확 준비되었습니다!`);

  return {
    success: true,
    message: messages.length > 0 ? messages.join(' ') : `${count}틱 경과. 변화 없음.`,
  };
}

// 농장 상태 복제 (불변성 유지)
export function cloneFarm(farm: FarmGrid): FarmGrid {
  return farm.map(row => row.map(cell => ({ ...cell })));
}
