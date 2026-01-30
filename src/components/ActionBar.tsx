import type { CropType } from '../types';

interface ActionBarProps {
  selectedCell: { x: number; y: number } | null;
  onPlant: (cropType: CropType) => void;
  onWater: () => void;
  onHarvest: () => void;
  onTick: () => void;
  onReset: () => void;
}

export function ActionBar({
  selectedCell,
  onPlant,
  onWater,
  onHarvest,
  onTick,
  onReset,
}: ActionBarProps) {
  const hasSelection = selectedCell !== null;

  return (
    <div className="game-card">
      <div className="game-card-header">
        <span className="text-xl">🎮</span>
        <span>액션</span>
        {hasSelection ? (
          <span className="ml-auto text-sm bg-white/20 px-2 py-0.5 rounded">
            ({selectedCell.x}, {selectedCell.y})
          </span>
        ) : (
          <span className="ml-auto text-sm opacity-70">셀을 선택하세요</span>
        )}
      </div>

      <div className="game-card-body">
        <div className="flex flex-wrap gap-2">
          {/* 심기 버튼들 */}
          <div className="flex gap-1.5">
            <button
              onClick={() => onPlant('carrot')}
              disabled={!hasSelection}
              className="game-button px-3 py-2 text-sm"
              style={{
                background: hasSelection
                  ? 'linear-gradient(180deg, #FB923C 0%, #EA580C 100%)'
                  : undefined,
              }}
            >
              🥕
            </button>
            <button
              onClick={() => onPlant('potato')}
              disabled={!hasSelection}
              className="game-button px-3 py-2 text-sm"
              style={{
                background: hasSelection
                  ? 'linear-gradient(180deg, #FBBF24 0%, #D97706 100%)'
                  : undefined,
              }}
            >
              🥔
            </button>
            <button
              onClick={() => onPlant('corn')}
              disabled={!hasSelection}
              className="game-button px-3 py-2 text-sm"
              style={{
                background: hasSelection
                  ? 'linear-gradient(180deg, #FCD34D 0%, #B45309 100%)'
                  : undefined,
              }}
            >
              🌽
            </button>
          </div>

          <div className="w-px h-8 bg-amber-300 self-center" />

          {/* 액션 버튼들 */}
          <div className="flex gap-1.5">
            <button
              onClick={onWater}
              disabled={!hasSelection}
              className="game-button game-button-secondary px-3 py-2 text-sm"
            >
              💧
            </button>
            <button
              onClick={onHarvest}
              disabled={!hasSelection}
              className="game-button game-button-success px-3 py-2 text-sm"
            >
              🌾
            </button>
          </div>

          <div className="w-px h-8 bg-amber-300 self-center" />

          {/* 시간/리셋 */}
          <div className="flex gap-1.5">
            <button onClick={onTick} className="game-button px-3 py-2 text-sm">
              ⏰ +1
            </button>
            <button onClick={onReset} className="game-button game-button-danger px-3 py-2 text-sm">
              🔄
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
