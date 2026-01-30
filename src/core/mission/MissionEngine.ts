/**
 * MissionEngine
 * 미션의 생명주기를 관리합니다.
 */

import type {
  Mission,
  MissionProgress,
  ObjectiveStatus,
  FarmGrid,
  Cell,
  CropType,
} from '../../types';
import { getMissionById, getNextMission, getFirstMission } from '../../data/missions';

export type MissionState = 'idle' | 'active' | 'completed' | 'failed';

export interface MissionEngineState {
  currentMission: Mission | null;
  state: MissionState;
  progress: MissionProgress;
  objectiveStatuses: ObjectiveStatus[];
}

/**
 * 미션 엔진 클래스
 */
export class MissionEngine {
  private currentMission: Mission | null = null;
  private state: MissionState = 'idle';
  private progress: MissionProgress;
  private objectiveStatuses: ObjectiveStatus[] = [];

  constructor(completedMissions: string[] = []) {
    this.progress = {
      completed: completedMissions,
      current: null,
      objectiveStatuses: [],
      hintsRevealed: 0,
      attempts: 0,
    };
  }

  /**
   * 현재 상태를 반환합니다.
   */
  getState(): MissionEngineState {
    return {
      currentMission: this.currentMission,
      state: this.state,
      progress: { ...this.progress },
      objectiveStatuses: [...this.objectiveStatuses],
    };
  }

  /**
   * 미션을 로드합니다.
   */
  loadMission(missionId: string): boolean {
    const mission = getMissionById(missionId);
    if (!mission) {
      console.error(`Mission not found: ${missionId}`);
      return false;
    }

    this.currentMission = mission;
    this.state = 'idle';
    this.progress.current = missionId;
    this.progress.hintsRevealed = 0;
    this.progress.attempts = 0;

    // 목표 상태 초기화
    this.objectiveStatuses = mission.objectives.map((obj) => ({
      objective: obj,
      isCompleted: false,
      progress: 0,
    }));

    return true;
  }

  /**
   * 미션을 시작합니다.
   */
  startMission(): boolean {
    if (!this.currentMission) {
      console.error('No mission loaded');
      return false;
    }

    this.state = 'active';
    this.progress.startedAt = new Date();
    this.progress.attempts += 1;

    return true;
  }

  /**
   * 첫 번째 미션을 시작합니다.
   */
  startFirstMission(): boolean {
    const firstMission = getFirstMission();
    if (!firstMission) return false;

    this.loadMission(firstMission.id);
    return this.startMission();
  }

  /**
   * 다음 미션으로 진행합니다.
   */
  nextMission(): boolean {
    if (!this.currentMission) return false;

    const next = getNextMission(this.currentMission.id);
    if (!next) return false;

    this.loadMission(next.id);
    return this.startMission();
  }

  /**
   * 미션을 리셋합니다.
   */
  resetMission(): boolean {
    if (!this.currentMission) return false;

    this.state = 'idle';
    this.progress.hintsRevealed = 0;

    // 목표 상태 리셋
    this.objectiveStatuses = this.currentMission.objectives.map((obj) => ({
      objective: obj,
      isCompleted: false,
      progress: 0,
    }));

    return true;
  }

  /**
   * 목표 상태를 업데이트합니다.
   */
  updateObjectiveStatus(objectiveId: string, completed: boolean, progress?: number): void {
    const status = this.objectiveStatuses.find(
      (s) => s.objective.id === objectiveId
    );
    if (status) {
      status.isCompleted = completed;
      if (progress !== undefined) {
        status.progress = progress;
      }
    }
  }

  /**
   * 모든 목표가 완료되었는지 확인합니다.
   */
  checkAllObjectivesCompleted(): boolean {
    return this.objectiveStatuses.every((s) => s.isCompleted);
  }

  /**
   * 미션을 완료 처리합니다.
   */
  completeMission(): boolean {
    if (!this.currentMission || this.state !== 'active') {
      return false;
    }

    if (!this.checkAllObjectivesCompleted()) {
      return false;
    }

    this.state = 'completed';
    this.progress.completedAt = new Date();

    // 완료 목록에 추가 (중복 방지)
    if (!this.progress.completed.includes(this.currentMission.id)) {
      this.progress.completed.push(this.currentMission.id);
    }

    return true;
  }

  /**
   * 미션을 실패 처리합니다.
   */
  failMission(): void {
    if (this.state === 'active') {
      this.state = 'failed';
    }
  }

  /**
   * 힌트를 공개합니다.
   */
  revealNextHint(): string | null {
    if (!this.currentMission) return null;

    const hints = this.currentMission.hints;
    if (this.progress.hintsRevealed >= hints.length) {
      return null; // 모든 힌트가 이미 공개됨
    }

    const hint = hints[this.progress.hintsRevealed];
    this.progress.hintsRevealed += 1;
    return hint;
  }

  /**
   * 공개된 힌트 목록을 반환합니다.
   */
  getRevealedHints(): string[] {
    if (!this.currentMission) return [];

    return this.currentMission.hints.slice(0, this.progress.hintsRevealed);
  }

  /**
   * 솔루션을 반환합니다.
   */
  getSolution(): string | null {
    if (!this.currentMission) return null;
    return this.currentMission.solution || null;
  }

  /**
   * 시작 코드를 반환합니다.
   */
  getStarterCode(): string {
    if (!this.currentMission) return '';
    return this.currentMission.starterCode || '';
  }

  /**
   * 미션 시작 상태로 농장을 초기화합니다.
   */
  getInitialFarmState(): FarmGrid | null {
    if (!this.currentMission?.startState) return null;

    const startState = this.currentMission.startState;
    const grid: FarmGrid = [];

    for (let y = 0; y < 5; y++) {
      const row: Cell[] = [];
      for (let x = 0; x < 5; x++) {
        const cellData = startState.farm[y]?.[x];

        if (cellData) {
          // 미션에서 정의된 셀 상태
          row.push({
            x,
            y,
            state: cellData.stage >= 3 ? 'ready' : cellData.stage > 0 ? 'growing' : 'planted',
            cropType: cellData.crop as CropType,
            growthStage: cellData.stage,
            waterLevel: cellData.water || 0,
            maxStage: 3, // TODO: 작물별 maxStage 조회
          });
        } else {
          // 빈 셀
          row.push({
            x,
            y,
            state: 'empty',
            cropType: null,
            growthStage: 0,
            waterLevel: 0,
            maxStage: 0,
          });
        }
      }
      grid.push(row);
    }

    return grid;
  }

  /**
   * 미션이 완료되었는지 확인합니다.
   */
  isCompleted(): boolean {
    return this.state === 'completed';
  }

  /**
   * 미션이 활성화되었는지 확인합니다.
   */
  isActive(): boolean {
    return this.state === 'active';
  }

  /**
   * 현재 미션을 반환합니다.
   */
  getCurrentMission(): Mission | null {
    return this.currentMission;
  }

  /**
   * 완료된 미션 ID 목록을 반환합니다.
   */
  getCompletedMissions(): string[] {
    return [...this.progress.completed];
  }
}

/**
 * 미션 엔진 인스턴스 생성
 */
export function createMissionEngine(completedMissions: string[] = []): MissionEngine {
  return new MissionEngine(completedMissions);
}

export default MissionEngine;
