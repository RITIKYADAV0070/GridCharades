import { Users, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface PlayerStatsProps {
  onlineCount: number;
  canUpdate: boolean;
  timeUntilUpdate: number;
}

const PlayerStats = ({ onlineCount, canUpdate, timeUntilUpdate }: PlayerStatsProps) => {
  return (
    <div className="flex items-center gap-6 p-4 rounded-xl bg-card border-2 border-border backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <div className="relative">
          <Users className="w-6 h-6 text-accent" />
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full animate-pulse" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Online Players</p>
          <p className="text-2xl font-bold text-foreground">{onlineCount}</p>
        </div>
      </div>
      
      <div className="h-12 w-px bg-border" />
      
      <div className="flex items-center gap-2">
        <Clock className={cn(
          "w-6 h-6",
          canUpdate ? "text-accent" : "text-destructive"
        )} />
        <div>
          <p className="text-sm text-muted-foreground">Update Status</p>
          <p className={cn(
            "text-lg font-semibold",
            canUpdate ? "text-accent" : "text-destructive"
          )}>
            {canUpdate ? "Ready" : `${timeUntilUpdate}s cooldown`}
          </p>
        </div>
      </div>
    </div>
  );
};

export default PlayerStats;
