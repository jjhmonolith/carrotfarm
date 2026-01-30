/**
 * MissionSelector Component
 * 미션 선택 드롭다운/리스트를 제공합니다.
 */

import { useState, useRef, useEffect } from 'react';
import type { Mission } from '../../types';

interface MissionSelectorProps {
  missions: Mission[];
  currentMissionId: string;
  completedMissionIds?: string[];
  onSelect: (id: string) => void;
}

export function MissionSelector({
  missions,
  currentMissionId,
  completedMissionIds = [],
  onSelect,
}: MissionSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentMission = missions.find((m) => m.id === currentMissionId);

  // 미션을 챕터별로 그룹화
  const missionsByChapter = missions.reduce<Record<number, Mission[]>>((acc, mission) => {
    if (!acc[mission.chapter]) {
      acc[mission.chapter] = [];
    }
    acc[mission.chapter].push(mission);
    return acc;
  }, {});

  // 외부 클릭 시 드롭다운 닫기
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 키보드 네비게이션
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
    } else if (event.key === 'Enter' || event.key === ' ') {
      setIsOpen(!isOpen);
    }
  };

  const isCompleted = (missionId: string) => completedMissionIds.includes(missionId);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* 선택 버튼 */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        className="
          w-full px-4 py-3 rounded-lg
          bg-white border-2 border-amber-200 hover:border-amber-300
          text-left flex items-center justify-between gap-3
          transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2
          shadow-sm hover:shadow
        "
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label="미션 선택"
      >
        <div className="flex items-center gap-3 min-w-0">
          {/* 미션 번호 뱃지 */}
          <span
            className={`
              flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold
              ${isCompleted(currentMissionId)
                ? 'bg-green-100 text-green-700'
                : 'bg-gradient-to-br from-amber-400 to-orange-400 text-white shadow-sm'
              }
            `}
          >
            {currentMission ? `${currentMission.chapter}-${currentMission.order}` : '?'}
          </span>

          {/* 미션 제목 */}
          <div className="min-w-0">
            <p className="text-sm font-medium text-amber-900 truncate">
              {currentMission?.title || '미션을 선택하세요'}
            </p>
            {currentMission && (
              <p className="text-xs text-amber-600 truncate">
                {currentMission.learningGoal}
              </p>
            )}
          </div>
        </div>

        {/* 화살표 아이콘 */}
        <svg
          className={`w-5 h-5 text-amber-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* 드롭다운 목록 */}
      {isOpen && (
        <div
          className="
            absolute z-50 w-full mt-2
            bg-white rounded-xl border border-amber-200 shadow-xl
            max-h-80 overflow-y-auto
            animate-slideDown
          "
          role="listbox"
          aria-label="미션 목록"
        >
          {Object.entries(missionsByChapter)
            .sort(([a], [b]) => Number(a) - Number(b))
            .map(([chapter, chapterMissions]) => (
              <div key={chapter}>
                {/* 챕터 헤더 */}
                <div className="sticky top-0 px-4 py-2 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100">
                  <h4 className="text-xs font-semibold text-amber-700 uppercase tracking-wide">
                    Chapter {chapter}
                  </h4>
                </div>

                {/* 미션 목록 */}
                <ul className="py-1">
                  {chapterMissions
                    .sort((a, b) => a.order - b.order)
                    .map((mission) => {
                      const completed = isCompleted(mission.id);
                      const isCurrent = mission.id === currentMissionId;

                      return (
                        <li key={mission.id}>
                          <button
                            onClick={() => {
                              onSelect(mission.id);
                              setIsOpen(false);
                            }}
                            className={`
                              w-full px-4 py-3 text-left flex items-center gap-3
                              transition-colors duration-150
                              ${isCurrent
                                ? 'bg-amber-100 border-l-4 border-amber-500'
                                : 'hover:bg-amber-50 border-l-4 border-transparent'
                              }
                            `}
                            role="option"
                            aria-selected={isCurrent}
                          >
                            {/* 완료 체크/번호 */}
                            <span
                              className={`
                                flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium
                                ${completed
                                  ? 'bg-green-500 text-white'
                                  : isCurrent
                                    ? 'bg-amber-500 text-white'
                                    : 'bg-amber-100 text-amber-700'
                                }
                              `}
                            >
                              {completed ? (
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                              ) : (
                                mission.order
                              )}
                            </span>

                            {/* 미션 정보 */}
                            <div className="min-w-0 flex-1">
                              <p
                                className={`
                                  text-sm font-medium truncate
                                  ${completed ? 'text-green-700' : 'text-amber-900'}
                                `}
                              >
                                {mission.title}
                              </p>
                              <p className="text-xs text-gray-500 truncate">
                                {mission.learningGoal}
                              </p>
                            </div>

                            {/* 현재 미션 표시 */}
                            {isCurrent && (
                              <span className="flex-shrink-0 text-xs bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full">
                                현재
                              </span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                </ul>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

export default MissionSelector;
