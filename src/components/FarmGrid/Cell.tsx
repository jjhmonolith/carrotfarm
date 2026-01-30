import { useState, useEffect, useRef } from 'react';
import type { Cell as CellType } from '../../types';
import { getCropEmoji } from '../../core/crops';

interface CellProps {
  cell: CellType;
  isSelected: boolean;
  onClick: () => void;
}

export function Cell({ cell, isSelected, onClick }: CellProps) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const prevState = useRef(cell.state);
  const prevGrowth = useRef(cell.growthStage);

  // 상태 변경 시 애니메이션 트리거
  useEffect(() => {
    const stateChanged = prevState.current !== cell.state;
    const growthChanged = prevGrowth.current !== cell.growthStage;

    if (stateChanged || growthChanged) {
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 400);
      prevState.current = cell.state;
      prevGrowth.current = cell.growthStage;
      return () => clearTimeout(timer);
    }
  }, [cell.state, cell.growthStage]);
  const getBackgroundColor = () => {
    switch (cell.state) {
      case 'empty':
        return 'bg-farm-soil';
      case 'planted':
        return 'bg-amber-700';
      case 'growing':
        return 'bg-amber-600';
      case 'ready':
        return 'bg-green-600';
      default:
        return 'bg-farm-soil';
    }
  };

  const getCellContent = () => {
    if (cell.state === 'empty') {
      return null;
    }

    if (cell.cropType) {
      return (
        <span className={`text-3xl ${isAnimating ? 'animate-grow' : ''}`}>
          {getCropEmoji(cell.cropType, cell.growthStage, cell.maxStage)}
        </span>
      );
    }

    return null;
  };

  // 호버 힌트 텍스트
  const getHintText = () => {
    switch (cell.state) {
      case 'empty':
        return '클릭하여 심기';
      case 'planted':
      case 'growing':
        return cell.waterLevel < 30 ? '물이 필요해요!' : '자라는 중...';
      case 'ready':
        return '수확 가능!';
      default:
        return '';
    }
  };

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setShowHint(true)}
      onMouseLeave={() => setShowHint(false)}
      className={`
        w-full aspect-square rounded-lg
        ${getBackgroundColor()}
        ${isSelected ? 'ring-4 ring-yellow-400 ring-offset-2' : ''}
        ${cell.state === 'ready' ? 'animate-pulse-glow' : ''}
        hover:brightness-110 transition-all duration-200
        flex flex-col items-center justify-center
        relative group
      `}
    >
      {getCellContent()}

      {/* 호버 힌트 */}
      {showHint && (
        <div className="absolute inset-0 flex items-end justify-center pb-1 pointer-events-none">
          <span className="text-[10px] bg-black/70 text-white px-1.5 py-0.5 rounded animate-fadeIn">
            {getHintText()}
          </span>
        </div>
      )}

      {/* 물 표시 */}
      {cell.waterLevel > 0 && (
        <div className="absolute top-1 right-1 text-xs bg-blue-400 text-white px-1 rounded">
          💧{cell.waterLevel}
        </div>
      )}

      {/* 성장 단계 표시 */}
      {cell.state !== 'empty' && (
        <div className="absolute bottom-1 left-1 text-xs bg-black/50 text-white px-1 rounded">
          {cell.growthStage}/{cell.maxStage}
        </div>
      )}

      {/* 좌표 표시 */}
      <div className="absolute top-1 left-1 text-[10px] text-white/60">
        {cell.x},{cell.y}
      </div>
    </button>
  );
}
