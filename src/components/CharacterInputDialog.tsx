import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CharacterInputDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (character: string) => void;
  x: number;
  y: number;
}

const CharacterInputDialog = ({ open, onClose, onSubmit, x, y }: CharacterInputDialogProps) => {
  const [character, setCharacter] = useState("");

  const handleSubmit = () => {
    if (character.trim()) {
      onSubmit(character.trim());
      setCharacter("");
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground">Enter Unicode Character</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Cell position: ({x}, {y})
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="character" className="text-foreground">Character</Label>
            <Input
              id="character"
              value={character}
              onChange={(e) => setCharacter(e.target.value.slice(0, 1))}
              placeholder="Enter a single character"
              maxLength={1}
              className="text-center text-4xl font-mono bg-secondary border-border text-foreground"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSubmit();
                }
              }}
            />
          </div>
          <p className="text-sm text-muted-foreground">
            You can enter any Unicode character including emojis: 😀, 🎮, ★, ♠, etc.
          </p>
        </div>
        <DialogFooter>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!character.trim()} className="bg-primary hover:bg-primary/90">
            Submit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CharacterInputDialog;
