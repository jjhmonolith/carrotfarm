/**
 * ObjectiveList Component
 * 미션 목표 체크리스트를 표시합니다.
 */

import type { MissionObjective, ObjectiveStatus } from '../../types';

interface ObjectiveListProps {
  objectives: MissionObjective[];
  statuses: ObjectiveStatus[];
}

export function ObjectiveList({ objectives, statuses }: ObjectiveListProps) {
  // 목표 ID로 상태를 찾는 헬퍼 함수
  const getStatus = (objectiveId: string): ObjectiveStatus | undefined => {
    return statuses.find((s) => s.objective.id === objectiveId);
  };

  if (objectives.length === 0) {
    return (
      <div className="text-gray-500 text-sm italic p-3">
        목표가 없습니다.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-amber-800 mb-3 flex items-center gap-2">
        <span className="w-5 h-5 bg-amber-100 rounded flex items-center justify-center text-xs">
          {statuses.filter((s) => s.isCompleted).length}/{objectives.length}
        </span>
        미션 목표
      </h3>
      <ul className="space-y-2" role="list" aria-label="미션 목표 목록">
        {objectives.map((objective) => {
          const status = getStatus(objective.id);
          const isCompleted = status?.isCompleted ?? false;
          const progress = status?.progress;

          return (
            <li
              key={objective.id}
              className={`
                flex items-start gap-3 p-3 rounded-lg transition-all duration-200
                ${isCompleted
                  ? 'bg-green-50 border border-green-200'
                  : 'bg-amber-50/50 border border-amber-100 hover:border-amber-200'
                }
              `}
              role="listitem"
              aria-label={`${objective.description} - ${isCompleted ? '완료됨' : '미완료'}`}
            >
              {/* 체크 아이콘 */}
              <div
                className={`
                  flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center
                  transition-all duration-300
                  ${isCompleted
                    ? 'bg-green-500 text-white shadow-sm shadow-green-200'
                    : 'border-2 border-amber-300 bg-white'
                  }
                `}
                aria-hidden="true"
              >
                {isCompleted ? (
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  <div className="w-2 h-2 rounded-full bg-amber-200" />
                )}
              </div>

              {/* 목표 설명 */}
              <div className="flex-1 min-w-0">
                <p
                  className={`
                    text-sm leading-relaxed
                    ${isCompleted
                      ? 'text-green-700 line-through decoration-green-400'
                      : 'text-amber-900'
                    }
                  `}
                >
                  {objective.description}
                </p>

                {/* 진행률 표시 (있는 경우) */}
                {progress !== undefined && progress > 0 && !isCompleted && (
                  <div className="mt-2">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-amber-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-amber-400 to-orange-400 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(progress * 100, 100)}%` }}
                        />
                      </div>
                      <span className="text-xs text-amber-600 font-medium tabular-nums">
                        {Math.round(progress * 100)}%
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default ObjectiveList;
