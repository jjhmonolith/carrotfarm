import type { FarmGrid as FarmGridType } from '../../types';
import { Cell } from './Cell';

interface FarmGridProps {
  farm: FarmGridType;
  selectedCell: { x: number; y: number } | null;
  onCellClick: (x: number, y: number) => void;
}

export function FarmGrid({ farm, selectedCell, onCellClick }: FarmGridProps) {
  return (
    <div className="bg-amber-900/30 p-4 rounded-xl">
      {/* 상단 좌표 라벨 */}
      <div className="grid grid-cols-5 gap-2 mb-2 ml-8">
        {[0, 1, 2, 3, 4].map(x => (
          <div key={x} className="text-center text-sm font-medium text-amber-800">
            {x}
          </div>
        ))}
      </div>

      <div className="flex">
        {/* 좌측 좌표 라벨 */}
        <div className="flex flex-col gap-2 mr-2 justify-around">
          {[0, 1, 2, 3, 4].map(y => (
            <div key={y} className="text-sm font-medium text-amber-800 w-6 text-right">
              {y}
            </div>
          ))}
        </div>

        {/* 그리드 */}
        <div className="grid grid-cols-5 gap-2 flex-1">
          {farm.map((row, y) =>
            row.map((cell, x) => (
              <Cell
                key={`${x}-${y}`}
                cell={cell}
                isSelected={selectedCell?.x === x && selectedCell?.y === y}
                onClick={() => onCellClick(x, y)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
