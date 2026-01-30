import { useState } from 'react';
import type { UseMissionReturn } from '../../hooks/useMission';
import type { ObjectiveStatus } from '../../types';
import { GameProgressBar } from '../UI/GameProgressBar';

interface MissionPanelProps {
  currentTick: number;
  inventory: Record<string, number>;
  mission?: UseMissionReturn;
}

function getObjectiveIcon(status: ObjectiveStatus): string {
  if (status.isCompleted) return '✅';
  if (status.progress !== undefined && status.progress > 0) return '🔄';
  return '⬜';
}

function calculateProgress(objectiveStatuses: ObjectiveStatus[]): { completed: number; total: number } {
  if (objectiveStatuses.length === 0) return { completed: 0, total: 0 };
  const completed = objectiveStatuses.filter((s) => s.isCompleted).length;
  return { completed, total: objectiveStatuses.length };
}

function ObjectiveList({ statuses }: { statuses: ObjectiveStatus[] }) {
  return (
    <div className="space-y-2">
      {statuses.map((status) => (
        <div
          key={status.objective.id}
          className={`flex items-start gap-2 p-2 rounded-lg transition-all ${
            status.isCompleted
              ? 'bg-green-100 border-2 border-green-300'
              : 'bg-amber-50 border-2 border-amber-200'
          }`}
        >
          <span className="text-lg flex-shrink-0">{getObjectiveIcon(status)}</span>
          <div className="flex-1">
            <span
              className={`text-sm font-medium ${
                status.isCompleted ? 'text-green-700 line-through' : 'text-amber-800'
              }`}
            >
              {status.objective.description}
            </span>
            {status.progress !== undefined && !status.isCompleted && (
              <div className="mt-1">
                <div className="h-1.5 bg-amber-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 transition-all"
                    style={{ width: `${Math.round(status.progress * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function MissionPanel({ mission }: MissionPanelProps) {
  const [showHints, setShowHints] = useState(false);

  const useMissionSystem = mission && mission.currentMission;

  const defaultObjectives = [
    { id: '1', description: '당근 1개 심기', isCompleted: false },
    { id: '2', description: '물 주기', isCompleted: false },
    { id: '3', description: '수확하기', isCompleted: false },
  ];

  const missionTitle = useMissionSystem ? mission.currentMission!.title : '첫 번째 수확';
  const missionStory = useMissionSystem
    ? mission.currentMission!.story
    : '당근을 심고 물을 주어 수확해보세요!';
  const learningGoal = useMissionSystem ? mission.currentMission!.learningGoal : undefined;
  const objectiveStatuses = useMissionSystem
    ? mission.objectiveStatuses
    : defaultObjectives.map((obj) => ({
        objective: { ...obj, type: 'harvest_count' as const },
        isCompleted: obj.isCompleted,
      }));

  const progress = calculateProgress(objectiveStatuses);

  const handleRevealHint = () => {
    if (mission?.revealNextHint) {
      mission.revealNextHint();
    }
    setShowHints(true);
  };

  return (
    <div className="game-card h-full flex flex-col">
      <div className="game-card-header">
        <span className="text-xl">📋</span>
        <span>미션</span>
        {useMissionSystem && mission.currentMission && (
          <span className="ml-auto text-sm opacity-80">
            Ch.{mission.currentMission.chapter}-{mission.currentMission.order}
          </span>
        )}
      </div>

      <div className="game-card-body flex-1 overflow-auto">
        {/* 미션 제목 */}
        <h3 className="text-lg font-bold text-amber-900 mb-2 flex items-center gap-2">
          {missionTitle}
          {useMissionSystem && mission.isCompleted && (
            <span className="text-green-500 animate-bounce">🎉</span>
          )}
        </h3>

        {/* 진행률 바 (체력바 스타일) */}
        {useMissionSystem && (
          <div className="mb-4">
            <GameProgressBar value={progress.completed} max={progress.total} />
          </div>
        )}

        {/* 스토리 */}
        <p className="text-sm text-amber-700 mb-4 leading-relaxed">{missionStory}</p>

        {/* 학습 목표 */}
        {learningGoal && (
          <div className="bg-blue-100 border-2 border-blue-300 rounded-lg p-3 mb-4">
            <p className="text-sm text-blue-800">
              <span className="font-bold">🎯 학습목표:</span> {learningGoal}
            </p>
          </div>
        )}

        {/* 목표 체크리스트 */}
        <div className="mb-4">
          <h4 className="text-sm font-bold text-amber-800 mb-2 flex items-center gap-1">
            <span>📝</span> 목표 체크리스트
          </h4>
          <ObjectiveList statuses={objectiveStatuses} />
        </div>

        {/* 힌트 섹션 */}
        {useMissionSystem && (
          <div className="border-t-2 border-amber-200 pt-3">
            <button
              onClick={handleRevealHint}
              disabled={
                mission.revealedHints.length >= (mission.currentMission?.hints.length || 0)
              }
              className="game-button game-button-secondary w-full py-2 text-sm flex items-center justify-center gap-2"
            >
              <span>💡</span> 힌트 보기
              {mission.currentMission && (
                <span className="opacity-70">
                  ({mission.revealedHints.length}/{mission.currentMission.hints.length})
                </span>
              )}
            </button>

            {showHints && mission.revealedHints.length > 0 && (
              <div className="mt-3 space-y-2">
                {mission.revealedHints.map((hint, idx) => (
                  <div
                    key={idx}
                    className="bg-yellow-100 border-2 border-yellow-300 rounded-lg p-3 text-sm text-yellow-800 animate-bubble-pop"
                  >
                    <span className="font-bold">힌트 {idx + 1}:</span> {hint}
                  </div>
                ))}
                <button
                  onClick={() => setShowHints(false)}
                  className="text-xs text-gray-500 hover:text-gray-700"
                >
                  힌트 숨기기
                </button>
              </div>
            )}
          </div>
        )}

        {/* 미션 완료 */}
        {useMissionSystem && mission.isCompleted && (
          <div className="mt-4 p-4 bg-green-100 border-2 border-green-400 rounded-lg animate-bubble-pop">
            <p className="text-center text-green-800 font-bold mb-2">🎉 미션 완료!</p>
            {mission.currentMission && (
              <p className="text-center text-sm text-green-700 mb-3">
                {mission.currentMission.successMessage}
              </p>
            )}
            <button
              onClick={() => mission.nextMission()}
              className="game-button game-button-success w-full py-2"
            >
              다음 미션으로 →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
