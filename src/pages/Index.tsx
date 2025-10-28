import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getPlayerColor, getStoredPlayerId } from "@/utils/playerUtils";
import { toast } from "sonner";
import GridCell from "@/components/GridCell";
import CharacterInputDialog from "@/components/CharacterInputDialog";
import PlayerStats from "@/components/PlayerStats";
import HistoryViewer from "@/components/HistoryViewer";
import { Button } from "@/components/ui/button";
import { History } from "lucide-react";

interface GridCell {
  x: number;
  y: number;
  character: string;
  player_id: string;
  player_color: string;
}

const GRID_SIZE = 10;
const COOLDOWN_TIME = 60; // 60 seconds

const Index = () => {
  const [grid, setGrid] = useState<Map<string, GridCell>>(new Map());
  const [selectedCell, setSelectedCell] = useState<{ x: number; y: number } | null>(null);
  const [playerId] = useState(getStoredPlayerId());
  const [playerColor] = useState(getPlayerColor(getStoredPlayerId()));
  const [onlineCount, setOnlineCount] = useState(0);
  const [lastUpdateTime, setLastUpdateTime] = useState<number | null>(null);
  const [timeUntilUpdate, setTimeUntilUpdate] = useState(0);
  const [canUpdate, setCanUpdate] = useState(true);
  const [isHistoryMode, setIsHistoryMode] = useState(false);
  const [historyGrid, setHistoryGrid] = useState<Map<string, { character: string; playerColor: string }>>(new Map());

  useEffect(() => {
    loadGrid();
    setupRealtimeSubscription();
    setupPresence();
    loadPlayerActivity();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (lastUpdateTime) {
        const elapsed = Math.floor((Date.now() - lastUpdateTime) / 1000);
        const remaining = Math.max(0, COOLDOWN_TIME - elapsed);
        setTimeUntilUpdate(remaining);
        setCanUpdate(remaining === 0);
      } else {
        setCanUpdate(true);
        setTimeUntilUpdate(0);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [lastUpdateTime]);

  const loadGrid = async () => {
    const { data, error } = await supabase
      .from('grid_cells')
      .select('*');

    if (error) {
      toast.error("Failed to load grid");
      return;
    }

    const gridMap = new Map<string, GridCell>();
    data?.forEach(cell => {
      gridMap.set(`${cell.x}-${cell.y}`, cell);
    });
    setGrid(gridMap);
  };

  const loadPlayerActivity = async () => {
    const { data } = await supabase
      .from('player_activity')
      .select('last_update_at')
      .eq('player_id', playerId)
      .maybeSingle();

    if (data?.last_update_at) {
      setLastUpdateTime(new Date(data.last_update_at).getTime());
    }
  };

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel('grid-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'grid_cells'
        },
        (payload) => {
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const cell = payload.new as GridCell;
            setGrid(prev => new Map(prev).set(`${cell.x}-${cell.y}`, cell));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const setupPresence = () => {
    const channel = supabase.channel('online-players');

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        setOnlineCount(Object.keys(state).length);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log('Player joined:', key, newPresences);
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log('Player left:', key, leftPresences);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            player_id: playerId,
            player_color: playerColor,
            online_at: new Date().toISOString(),
          });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleCellClick = (x: number, y: number) => {
    if (isHistoryMode) return;
    
    if (!canUpdate) {
      toast.error(`Please wait ${timeUntilUpdate}s before updating again`);
      return;
    }

    const cellKey = `${x}-${y}`;
    if (grid.has(cellKey)) {
      toast.error("This cell is already occupied");
      return;
    }

    setSelectedCell({ x, y });
  };

  const handleCharacterSubmit = async (character: string) => {
    if (!selectedCell || !canUpdate) return;

    const { x, y } = selectedCell;
    const now = new Date().toISOString();

    const { error: cellError } = await supabase
      .from('grid_cells')
      .upsert({
        x,
        y,
        character,
        player_id: playerId,
        player_color: playerColor,
        updated_at: now
      });

    if (cellError) {
      toast.error("Failed to update cell");
      return;
    }

    const { error: activityError } = await supabase
      .from('player_activity')
      .upsert({
        player_id: playerId,
        player_color: playerColor,
        last_update_at: now
      });

    if (activityError) {
      console.error("Failed to update player activity:", activityError);
    }

    setLastUpdateTime(Date.now());
    toast.success("Cell updated successfully!");
    setSelectedCell(null);
  };

  const handleHistoryView = (cells: Map<string, { character: string; playerColor: string }>) => {
    setHistoryGrid(cells);
    setIsHistoryMode(true);
  };

  const handleExitHistory = () => {
    setIsHistoryMode(false);
    setHistoryGrid(new Map());
  };

  

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="text-center space-y-4">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-primary via-primary-glow to-accent bg-clip-text text-transparent">
            Multiplayer Grid
          </h1>
          <p className="text-muted-foreground text-lg">
            Collaborate with players worldwide on a shared 10x10 grid
          </p>
        </header>

        <div className="flex justify-center">
          <PlayerStats
            onlineCount={onlineCount}
            canUpdate={canUpdate}
            timeUntilUpdate={timeUntilUpdate}
          />
        </div>

        <div className="flex justify-center gap-4">
          <Button
            onClick={() => setIsHistoryMode(!isHistoryMode)}
            variant="secondary"
            className="flex items-center gap-2"
          >
            <History className="w-4 h-4" />
            {isHistoryMode ? "Exit" : "View"} History
          </Button>
        </div>

        <div className="flex justify-center">
          <div
            className="grid gap-2 p-6 rounded-2xl bg-card/50 backdrop-blur-sm border-2 border-border shadow-2xl"
            style={{
              gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
              maxWidth: '600px',
            }}
          >
            {Array.from({ length: GRID_SIZE }, (_, y) =>
              Array.from({ length: GRID_SIZE }, (_, x) => {
                const cellKey = `${x}-${y}`;
                
                if (isHistoryMode) {
                  const historyCell = historyGrid.get(cellKey);
                  return (
                    <GridCell
                      key={cellKey}
                      x={x}
                      y={y}
                      character={historyCell?.character || ''}
                      playerColor={historyCell?.playerColor || playerColor}
                      isOwnCell={false}
                      onClick={() => handleCellClick(x, y)}
                      isDisabled={true}
                    />
                  );
                }
                
                const cell = grid.get(cellKey);
                const isOwnCell = cell?.player_id === playerId;

                return (
                  <GridCell
                    key={cellKey}
                    x={x}
                    y={y}
                    character={cell?.character || ''}
                    playerColor={cell?.player_color || playerColor}
                    isOwnCell={isOwnCell}
                    onClick={() => handleCellClick(x, y)}
                    isDisabled={!canUpdate}
                  />
                );
              })
            )}
          </div>
        </div>

        {selectedCell && (
          <CharacterInputDialog
            open={!!selectedCell}
            onClose={() => setSelectedCell(null)}
            onSubmit={handleCharacterSubmit}
            x={selectedCell.x}
            y={selectedCell.y}
          />
        )}

        <HistoryViewer
          isActive={isHistoryMode}
          onHistoryView={handleHistoryView}
          onExitHistory={handleExitHistory}
        />

        <footer className="text-center text-sm text-muted-foreground pt-8">
          <p>Your Player ID: <span className="font-mono" style={{ color: playerColor }}>{playerId}</span></p>
          <p className="mt-2">Built with React, Lovable Cloud (Supabase) & Real-time WebSockets</p>
        </footer>
      </div>
    </div>
  );
};

export default Index;
