import { cn } from "@/lib/utils";

interface GridCellProps {
  x: number;
  y: number;
  character: string;
  playerColor: string;
  isOwnCell: boolean;
  onClick: () => void;
  isDisabled: boolean;
}

const GridCell = ({ x, y, character, playerColor, isOwnCell, onClick, isDisabled }: GridCellProps) => {
  return (
    <button
      onClick={onClick}
      disabled={isDisabled || !!character}
      className={cn(
        "aspect-square rounded-lg border-2 transition-all duration-300",
        "flex items-center justify-center text-2xl font-mono font-bold",
        "bg-[hsl(var(--grid-cell-bg))] border-[hsl(var(--grid-cell-border))]",
        !character && !isDisabled && "hover:bg-[hsl(var(--grid-cell-hover))] hover:border-primary cursor-pointer hover:shadow-[0_0_15px_hsl(var(--primary)/0.3)] hover:scale-105",
        character && "cursor-default",
        isOwnCell && "ring-2 ring-primary ring-offset-2 ring-offset-background",
        isDisabled && !character && "opacity-50 cursor-not-allowed"
      )}
      style={{
        color: character ? playerColor : 'hsl(var(--muted-foreground))',
        textShadow: character ? `0 0 10px ${playerColor}40` : 'none'
      }}
    >
      {character || ''}
    </button>
  );
};

export default GridCell;
