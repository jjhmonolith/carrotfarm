interface GameBadgeProps {
  icon?: string;
  text: string;
  className?: string;
}

export function GameBadge({ icon, text, className = '' }: GameBadgeProps) {
  return (
    <span className={`game-badge ${className}`}>
      {icon && <span>{icon}</span>}
      <span>{text}</span>
    </span>
  );
}
