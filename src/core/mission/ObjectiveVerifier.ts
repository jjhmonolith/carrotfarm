/**
 * ObjectiveVerifier
 * 미션 목표 달성 여부를 검증합니다.
 */

import type {
  MissionObjective,
  ObjectiveStatus,
  FarmGrid,
  CropType,
  CellState,
  CodeAnalysisResult,
} from '../../types';

export interface VerificationContext {
  farm: FarmGrid;
  inventory: Record<CropType, number>;
  harvestCount: Record<CropType, number>;
  plantCount: Record<CropType, number>;
  codeAnalysis?: CodeAnalysisResult;
  hasErrors?: boolean;
}

/**
 * 모든 목표를 검증합니다.
 */
export function verifyAllObjectives(
  objectives: MissionObjective[],
  context: VerificationContext
): ObjectiveStatus[] {
  return objectives.map((objective) => verifyObjective(objective, context));
}

/**
 * 단일 목표를 검증합니다.
 */
export function verifyObjective(
  objective: MissionObjective,
  context: VerificationContext
): ObjectiveStatus {
  switch (objective.type) {
    case 'harvest_count':
      return verifyHarvestCount(objective, context);

    case 'plant_count':
      return verifyPlantCount(objective, context);

    case 'cell_state':
      return verifyCellState(objective, context);

    case 'pattern':
      return verifyPattern(objective, context);

    case 'code_constraint':
      return verifyCodeConstraint(objective, context);

    case 'no_errors':
      return verifyNoErrors(objective, context);

    case 'inventory_count':
      return verifyInventoryCount(objective, context);

    default:
      return {
        objective,
        isCompleted: false,
        progress: 0,
      };
  }
}

/**
 * 수확 개수 목표 검증
 */
function verifyHarvestCount(
  objective: MissionObjective,
  context: VerificationContext
): ObjectiveStatus {
  const target = objective.target as CropType;
  const requiredCount = objective.count || 1;
  const currentCount = context.harvestCount[target] || 0;

  return {
    objective,
    isCompleted: currentCount >= requiredCount,
    progress: Math.min(currentCount / requiredCount, 1),
  };
}

/**
 * 심기 개수 목표 검증
 */
function verifyPlantCount(
  objective: MissionObjective,
  context: VerificationContext
): ObjectiveStatus {
  const target = objective.target as CropType;
  const requiredCount = objective.count || 1;

  // 농장에서 해당 작물 개수 세기
  let currentCount = 0;
  for (const row of context.farm) {
    for (const cell of row) {
      if (cell.cropType === target && cell.state !== 'empty') {
        currentCount++;
      }
    }
  }

  // plantCount 기록도 확인
  const plantedCount = context.plantCount[target] || 0;
  currentCount = Math.max(currentCount, plantedCount);

  return {
    objective,
    isCompleted: currentCount >= requiredCount,
    progress: Math.min(currentCount / requiredCount, 1),
  };
}

/**
 * 셀 상태 목표 검증
 */
function verifyCellState(
  objective: MissionObjective,
  context: VerificationContext
): ObjectiveStatus {
  const position = objective.position;
  const expectedState = objective.expectedState as CellState;

  if (!position) {
    return { objective, isCompleted: false, progress: 0 };
  }

  const cell = context.farm[position.y]?.[position.x];
  if (!cell) {
    return { objective, isCompleted: false, progress: 0 };
  }

  // 상태 비교 로직
  let isCompleted = false;

  switch (expectedState) {
    case 'empty':
      isCompleted = cell.state === 'empty';
      break;
    case 'planted':
      // planted, growing, ready 모두 심어진 상태로 인정
      isCompleted = cell.state !== 'empty';
      break;
    case 'growing':
      isCompleted = cell.state === 'growing' || cell.state === 'ready';
      break;
    case 'ready':
      isCompleted = cell.state === 'ready';
      break;
    default:
      isCompleted = cell.state === expectedState;
  }

  return {
    objective,
    isCompleted,
    progress: isCompleted ? 1 : 0,
  };
}

/**
 * 패턴 목표 검증 (예: 체커보드, 줄 심기 등)
 */
function verifyPattern(
  objective: MissionObjective,
  _context: VerificationContext
): ObjectiveStatus {
  // TODO: 다양한 패턴 검증 로직 구현
  // 현재는 기본 구현만 제공
  return {
    objective,
    isCompleted: false,
    progress: 0,
  };
}

/**
 * 코드 제약 조건 목표 검증
 */
function verifyCodeConstraint(
  objective: MissionObjective,
  context: VerificationContext
): ObjectiveStatus {
  if (!context.codeAnalysis || !objective.constraint) {
    return { objective, isCompleted: false, progress: 0 };
  }

  const isCompleted = context.codeAnalysis.constraints[objective.constraint] || false;

  return {
    objective,
    isCompleted,
    progress: isCompleted ? 1 : 0,
  };
}

/**
 * 에러 없음 목표 검증
 */
function verifyNoErrors(
  objective: MissionObjective,
  context: VerificationContext
): ObjectiveStatus {
  const isCompleted = context.hasErrors !== true;

  return {
    objective,
    isCompleted,
    progress: isCompleted ? 1 : 0,
  };
}

/**
 * 인벤토리 개수 목표 검증
 */
function verifyInventoryCount(
  objective: MissionObjective,
  context: VerificationContext
): ObjectiveStatus {
  const target = objective.target as CropType;
  const requiredCount = objective.count || 1;
  const currentCount = context.inventory[target] || 0;

  return {
    objective,
    isCompleted: currentCount >= requiredCount,
    progress: Math.min(currentCount / requiredCount, 1),
  };
}

/**
 * 빈 검증 컨텍스트 생성
 */
export function createEmptyContext(): VerificationContext {
  return {
    farm: [],
    inventory: { carrot: 0, potato: 0, corn: 0 },
    harvestCount: { carrot: 0, potato: 0, corn: 0 },
    plantCount: { carrot: 0, potato: 0, corn: 0 },
    hasErrors: false,
  };
}

/**
 * 농장에서 특정 작물 개수 세기
 */
export function countCropsInFarm(farm: FarmGrid, cropType: CropType): number {
  let count = 0;
  for (const row of farm) {
    for (const cell of row) {
      if (cell.cropType === cropType && cell.state !== 'empty') {
        count++;
      }
    }
  }
  return count;
}

/**
 * 농장에서 특정 상태의 셀 개수 세기
 */
export function countCellsByState(farm: FarmGrid, state: CellState): number {
  let count = 0;
  for (const row of farm) {
    for (const cell of row) {
      if (cell.state === state) {
        count++;
      }
    }
  }
  return count;
}

export default {
  verifyAllObjectives,
  verifyObjective,
  createEmptyContext,
  countCropsInFarm,
  countCellsByState,
};
