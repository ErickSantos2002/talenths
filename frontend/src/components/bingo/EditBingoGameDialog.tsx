import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { bingo as bingoApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BingoWinnerModeSelect } from "./BingoWinnerModeSelect";
import type { BingoGame } from "@/types/bingo";

interface Props {
  game: BingoGame | null;
  totalCards: number;
  onOpenChange: (open: boolean) => void;
}

/** Ajusta um jogo em rascunho. As cartelas não mudam: podem já estar impressas. */
export function EditBingoGameDialog({ game, totalCards, onOpenChange }: Props) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [winnerMode, setWinnerMode] = useState<"auto" | "manual">("auto");
  const [winnersTarget, setWinnersTarget] = useState("1");
  const [nearThreshold, setNearThreshold] = useState("2");

  useEffect(() => {
    if (!game) return;
    setWinnerMode(game.winner_mode ?? "auto");
    setWinnersTarget(String(game.winners_target));
    setNearThreshold(String(game.near_threshold));
  }, [game]);

  const winners = parseInt(winnersTarget) || 0;
  const valid = winners >= 1 && winners <= totalCards;

  const mutation = useMutation({
    mutationFn: () => bingoApi.updateGame(game!.id, {
      winner_mode: winnerMode, winners_target: winners, near_threshold: parseInt(nearThreshold),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bingo-games"] });
      queryClient.invalidateQueries({ queryKey: ["bingo-game", game!.id] });
      toast({ title: "Jogo atualizado" });
      onOpenChange(false);
    },
    onError: (e: Error) => toast({ title: "Não foi possível salvar", description: e.message, variant: "destructive" }),
  });

  return (
    <Dialog open={!!game} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Editar {game?.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <BingoWinnerModeSelect value={winnerMode} onChange={setWinnerMode} />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="bingo-edit-winners">Ganhadores</Label>
              <Input
                id="bingo-edit-winners"
                type="number"
                inputMode="numeric"
                min={1}
                max={totalCards}
                value={winnersTarget}
                onChange={(e) => setWinnersTarget(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bingo-edit-near">Avisar quando</Label>
              <Select value={nearThreshold} onValueChange={setNearThreshold}>
                <SelectTrigger id="bingo-edit-near"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Faltando 1</SelectItem>
                  <SelectItem value="2">Faltando 1 e 2</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {!valid && (
            <p className="text-xs text-destructive">O nº de ganhadores deve ser entre 1 e {totalCards}.</p>
          )}
          <p className="text-xs text-muted-foreground">As cartelas continuam as mesmas: não precisa reimprimir.</p>
        </div>
        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={() => mutation.mutate()} disabled={!valid || mutation.isPending}>
            {mutation.isPending ? "Salvando..." : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
