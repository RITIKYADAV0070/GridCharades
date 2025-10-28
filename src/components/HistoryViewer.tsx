import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { History, Play, Pause, SkipBack, SkipForward } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface HistoryEntry {
  x: number;
  y: number;
  character: string;
  player_color: string;
  created_at: string;
}

interface HistoryViewerProps {
  onHistoryView: (cells: Map<string, { character: string; playerColor: string }>) => void;
  onExitHistory: () => void;
  isActive: boolean;
}

const HistoryViewer = ({ onHistoryView, onExitHistory, isActive }: HistoryViewerProps) => {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (isActive) {
      loadHistory();
    }
  }, [isActive]);

  useEffect(() => {
    if (isPlaying && currentIndex < history.length - 1) {
      const timer = setTimeout(() => {
        setCurrentIndex(prev => prev + 1);
      }, 500);
      return () => clearTimeout(timer);
    } else if (currentIndex >= history.length - 1) {
      setIsPlaying(false);
    }
  }, [isPlaying, currentIndex, history.length]);

  useEffect(() => {
    if (history.length > 0) {
      updateGridFromHistory();
    }
  }, [currentIndex, history]);

  const loadHistory = async () => {
    const { data, error } = await supabase
      .from('grid_history')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      toast.error("Failed to load history");
      return;
    }

    setHistory(data || []);
    setCurrentIndex(data?.length ? data.length - 1 : 0);
  };

  const updateGridFromHistory = () => {
    const cellMap = new Map<string, { character: string; playerColor: string }>();
    
    for (let i = 0; i <= currentIndex; i++) {
      const entry = history[i];
      const key = `${entry.x}-${entry.y}`;
      cellMap.set(key, {
        character: entry.character,
        playerColor: entry.player_color
      });
    }
    
    onHistoryView(cellMap);
  };

  if (!isActive) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 p-6 bg-card/95 backdrop-blur-lg border-t-2 border-border z-50">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-accent" />
            <h3 className="text-lg font-semibold text-foreground">History Viewer</h3>
            <span className="text-sm text-muted-foreground">
              ({currentIndex + 1} / {history.length})
            </span>
          </div>
          <Button onClick={onExitHistory} variant="secondary" size="sm">
            Exit History
          </Button>
        </div>

        <div className="flex items-center gap-4">
          <Button
            onClick={() => setCurrentIndex(0)}
            variant="secondary"
            size="sm"
            disabled={currentIndex === 0}
          >
            <SkipBack className="w-4 h-4" />
          </Button>

          <Button
            onClick={() => setIsPlaying(!isPlaying)}
            variant="secondary"
            size="sm"
            disabled={history.length === 0}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </Button>

          <Button
            onClick={() => setCurrentIndex(history.length - 1)}
            variant="secondary"
            size="sm"
            disabled={currentIndex === history.length - 1}
          >
            <SkipForward className="w-4 h-4" />
          </Button>

          <div className="flex-1">
            <Slider
              value={[currentIndex]}
              onValueChange={(value) => {
                setCurrentIndex(value[0]);
                setIsPlaying(false);
              }}
              max={Math.max(0, history.length - 1)}
              step={1}
              className="w-full"
            />
          </div>
        </div>

        {history[currentIndex] && (
          <p className="text-sm text-muted-foreground text-center">
            {new Date(history[currentIndex].created_at).toLocaleString()}
          </p>
        )}
      </div>
    </div>
  );
};

export default HistoryViewer;
