import type { ReactNode } from 'react';

interface GameCardProps {
  title: string;
  icon?: string;
  children: ReactNode;
  className?: string;
}

export function GameCard({ title, icon, children, className = '' }: GameCardProps) {
  return (
    <div className={`game-card ${className}`}>
      <div className="game-card-header">
        {icon && <span className="text-xl">{icon}</span>}
        <span>{title}</span>
      </div>
      <div className="game-card-body">
        {children}
      </div>
    </div>
  );
}
