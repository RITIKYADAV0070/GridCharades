-- Create grid_cells table to store the 10x10 grid state
CREATE TABLE public.grid_cells (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  x INTEGER NOT NULL CHECK (x >= 0 AND x < 10),
  y INTEGER NOT NULL CHECK (y >= 0 AND y < 10),
  character TEXT NOT NULL,
  player_id TEXT NOT NULL,
  player_color TEXT NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(x, y)
);

-- Create player_activity table to track when players last updated
CREATE TABLE public.player_activity (
  player_id TEXT PRIMARY KEY,
  last_update_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  player_color TEXT NOT NULL
);

-- Create grid_history table for time-travel feature
CREATE TABLE public.grid_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  x INTEGER NOT NULL,
  y INTEGER NOT NULL,
  character TEXT NOT NULL,
  player_id TEXT NOT NULL,
  player_color TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.grid_cells ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grid_history ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (anyone can read)
CREATE POLICY "Anyone can view grid cells"
  ON public.grid_cells FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert grid cells"
  ON public.grid_cells FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update grid cells"
  ON public.grid_cells FOR UPDATE
  USING (true);

CREATE POLICY "Anyone can view player activity"
  ON public.player_activity FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert player activity"
  ON public.player_activity FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update player activity"
  ON public.player_activity FOR UPDATE
  USING (true);

CREATE POLICY "Anyone can view grid history"
  ON public.grid_history FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert grid history"
  ON public.grid_history FOR INSERT
  WITH CHECK (true);

-- Create indexes for better query performance
CREATE INDEX idx_grid_cells_coords ON public.grid_cells(x, y);
CREATE INDEX idx_grid_history_coords_time ON public.grid_history(x, y, created_at DESC);

-- Enable realtime for all tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.grid_cells;
ALTER PUBLICATION supabase_realtime ADD TABLE public.player_activity;
ALTER PUBLICATION supabase_realtime ADD TABLE public.grid_history;

-- Function to automatically add to history when grid is updated
CREATE OR REPLACE FUNCTION public.add_to_grid_history()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.grid_history (x, y, character, player_id, player_color, created_at)
  VALUES (NEW.x, NEW.y, NEW.character, NEW.player_id, NEW.player_color, NEW.updated_at);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to call the history function
CREATE TRIGGER grid_cell_history_trigger
  AFTER INSERT OR UPDATE ON public.grid_cells
  FOR EACH ROW
  EXECUTE FUNCTION public.add_to_grid_history();