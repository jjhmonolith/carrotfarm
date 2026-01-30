/**
 * useMission Hook
 * 미션 시스템 상태를 관리합니다.
 */

import { useState, useCallback } from 'react';
import type {
  Mission,
  MissionProgress,
  ObjectiveStatus,
  FarmGrid,
  CropType,
  CodeAnalysisResult,
} from '../types';
import { createMissionEngine } from '../core/mission/MissionEngine';
import { verifyAllObjectives, type VerificationContext } from '../core/mission/ObjectiveVerifier';
import { analyzeCode } from '../core/mission/CodeAnalyzer';

export interface UseMissionReturn {
  // 상태
  currentMission: Mission | null;
  progress: MissionProgress;
  objectiveStatuses: ObjectiveStatus[];
  isCompleted: boolean;
  isActive: boolean;

  // 미션 액션
  loadMission: (missionId: string) => boolean;
  startMission: () => boolean;
  startFirstMission: () => boolean;
  nextMission: () => boolean;
  resetMission: () => boolean;

  // 목표 검증
  checkObjectives: (
    farm: FarmGrid,
    inventory: Record<CropType, number>,
    harvestCount: Record<CropType, number>,
    plantCount: Record<CropType, number>,
    code?: string
  ) => Promise<boolean>;

  // 힌트
  revealedHints: string[];
  revealNextHint: () => string | null;
  getSolution: () => string | null;

  // 초기 상태
  getInitialFarmState: () => FarmGrid | null;
  getStarterCode: () => string;
}

export function useMission(completedMissions: string[] = []): UseMissionReturn {
  // 미션 엔진 인스턴스
  const [engine] = useState(() => createMissionEngine(completedMissions));

  // 상태
  const [currentMission, setCurrentMission] = useState<Mission | null>(null);
  const [progress, setProgress] = useState<MissionProgress>({
    completed: completedMissions,
    current: null,
    objectiveStatuses: [],
    hintsRevealed: 0,
    attempts: 0,
  });
  const [objectiveStatuses, setObjectiveStatuses] = useState<ObjectiveStatus[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [revealedHints, setRevealedHints] = useState<string[]>([]);

  // 엔진 상태 동기화
  const syncState = useCallback(() => {
    const state = engine.getState();
    setCurrentMission(state.currentMission);
    setProgress(state.progress);
    setObjectiveStatuses(state.objectiveStatuses);
    setIsCompleted(engine.isCompleted());
    setIsActive(engine.isActive());
    setRevealedHints(engine.getRevealedHints());
  }, [engine]);

  // 미션 로드
  const loadMission = useCallback(
    (missionId: string): boolean => {
      const result = engine.loadMission(missionId);
      syncState();
      return result;
    },
    [engine, syncState]
  );

  // 미션 시작
  const startMission = useCallback((): boolean => {
    const result = engine.startMission();
    syncState();
    return result;
  }, [engine, syncState]);

  // 첫 미션 시작
  const startFirstMission = useCallback((): boolean => {
    const result = engine.startFirstMission();
    syncState();
    return result;
  }, [engine, syncState]);

  // 다음 미션
  const nextMission = useCallback((): boolean => {
    const result = engine.nextMission();
    syncState();
    return result;
  }, [engine, syncState]);

  // 미션 리셋
  const resetMission = useCallback((): boolean => {
    const result = engine.resetMission();
    syncState();
    return result;
  }, [engine, syncState]);

  // 목표 검증
  const checkObjectives = useCallback(
    async (
      farm: FarmGrid,
      inventory: Record<CropType, number>,
      harvestCount: Record<CropType, number>,
      plantCount: Record<CropType, number>,
      code?: string
    ): Promise<boolean> => {
      if (!currentMission) return false;

      // 코드 분석 (있는 경우)
      let codeAnalysis: CodeAnalysisResult | undefined;
      if (code) {
        codeAnalysis = await analyzeCode(code, currentMission, false);
      }

      // 검증 컨텍스트 생성
      const context: VerificationContext = {
        farm,
        inventory,
        harvestCount,
        plantCount,
        codeAnalysis,
        hasErrors: false,
      };

      // 목표 검증
      const statuses = verifyAllObjectives(currentMission.objectives, context);

      // 엔진 상태 업데이트
      statuses.forEach((status) => {
        engine.updateObjectiveStatus(
          status.objective.id,
          status.isCompleted,
          status.progress
        );
      });

      // 모든 목표 완료 확인
      const allCompleted = statuses.every((s) => s.isCompleted);

      if (allCompleted) {
        engine.completeMission();
      }

      syncState();
      return allCompleted;
    },
    [currentMission, engine, syncState]
  );

  // 힌트 공개
  const revealNextHint = useCallback((): string | null => {
    const hint = engine.revealNextHint();
    syncState();
    return hint;
  }, [engine, syncState]);

  // 솔루션 가져오기
  const getSolution = useCallback((): string | null => {
    return engine.getSolution();
  }, [engine]);

  // 초기 농장 상태
  const getInitialFarmState = useCallback((): FarmGrid | null => {
    return engine.getInitialFarmState();
  }, [engine]);

  // 시작 코드
  const getStarterCode = useCallback((): string => {
    return engine.getStarterCode();
  }, [engine]);

  return {
    // 상태
    currentMission,
    progress,
    objectiveStatuses,
    isCompleted,
    isActive,

    // 액션
    loadMission,
    startMission,
    startFirstMission,
    nextMission,
    resetMission,

    // 검증
    checkObjectives,

    // 힌트
    revealedHints,
    revealNextHint,
    getSolution,

    // 초기 상태
    getInitialFarmState,
    getStarterCode,
  };
}

export default useMission;
