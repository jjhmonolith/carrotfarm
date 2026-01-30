interface GameProgressBarProps {
  value: number;
  max: number;
  showText?: boolean;
  className?: string;
}

export function GameProgressBar({
  value,
  max,
  showText = true,
  className = '',
}: GameProgressBarProps) {
  const percent = max > 0 ? Math.round((value / max) * 100) : 0;

  return (
    <div className={`game-progress-bar ${className}`}>
      <div
        className="game-progress-fill"
        style={{ width: `${percent}%` }}
      />
      {showText && (
        <div className="game-progress-text">
          {value}/{max} ({percent}%)
        </div>
      )}
    </div>
  );
}
