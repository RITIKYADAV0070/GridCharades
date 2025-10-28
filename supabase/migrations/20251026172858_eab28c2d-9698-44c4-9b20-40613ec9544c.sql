-- Fix search path for the add_to_grid_history function
CREATE OR REPLACE FUNCTION public.add_to_grid_history()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.grid_history (x, y, character, player_id, player_color, created_at)
  VALUES (NEW.x, NEW.y, NEW.character, NEW.player_id, NEW.player_color, NEW.updated_at);
  RETURN NEW;
END;
$$;