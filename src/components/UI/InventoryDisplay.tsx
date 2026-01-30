interface InventoryDisplayProps {
  inventory: {
    carrot: number;
    potato: number;
    corn: number;
  };
  className?: string;
}

const cropIcons: Record<string, string> = {
  carrot: '🥕',
  potato: '🥔',
  corn: '🌽',
};

export function InventoryDisplay({ inventory, className = '' }: InventoryDisplayProps) {
  return (
    <div className={`game-card ${className}`}>
      <div className="game-card-header">
        <span className="text-xl">🎒</span>
        <span>인벤토리</span>
      </div>
      <div className="game-card-body">
        <div className="flex gap-3 justify-center">
          {Object.entries(inventory).map(([crop, count]) => (
            <div key={crop} className="inventory-slot">
              <span>{cropIcons[crop]}</span>
              <span className="inventory-slot-count">x{count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
