import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import { bingo as bingoApi } from "@/lib/api";
import { bingoCardLabel, findBingoCard } from "@/lib/bingo";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BingoCard } from "./BingoCard";
import type { BingoCard as BingoCardType, BingoWinnerInfo } from "@/types/bingo";

interface Props {
  gameId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cards: BingoCardType[];
  drawn: Set<number>;
  winnerCardIds: Set<string>;
  numberPool: number;
  numbered: boolean;
  onMarked: (winner: BingoWinnerInfo) => void;
}

/** Modo manual: alguém gritou BINGO. Confere a cartela e marca no próximo lugar. */
export function BingoMarkWinnerDialog({
  gameId, open, onOpenChange, cards, drawn, winnerCardIds, numberPool, numbered, onMarked,
}: Props) {
  const { toast } = useToast();
  const [query, setQuery] = useState("");

  const card = findBingoCard(cards, query);
  const marked = card ? card.numbers.filter((n) => drawn.has(n)) : [];
  const pending = card ? card.numbers.filter((n) => !drawn.has(n)) : [];
  const alreadyWon = !!card && winnerCardIds.has(card.id);
  const full = !!card && pending.length === 0;

  const close = (next: boolean) => {
    if (!next) setQuery("");
    onOpenChange(next);
  };

  const mutation = useMutation({
    mutationFn: () => bingoApi.markWinner(gameId, card!.id),
    onSuccess: (w) => { close(false); onMarked(w); },
    onError: (e: Error) => toast({ title: "Não foi possível marcar", description: e.message, variant: "destructive" }),
  });

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Marcar ganhador</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="bingo-mark-query">{numbered ? "Número da cartela" : "Nome de quem gritou"}</Label>
            <Input
              id="bingo-mark-query"
              autoFocus
              inputMode={numbered ? "numeric" : "text"}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={numbered ? "Ex: 22" : "Ex: Ana"}
              className="text-lg"
            />
          </div>

          {query.trim() !== "" && !card && (
            <p className="text-sm text-muted-foreground">Nenhuma cartela encontrada.</p>
          )}

          {card && (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="text-base font-bold">{bingoCardLabel(card)}</span>
                {alreadyWon ? (
                  <span className="text-sm font-semibold text-amber-500">Já foi marcada como ganhadora</span>
                ) : full ? (
                  <span className="flex items-center gap-1 text-sm font-semibold text-emerald-500">
                    <CheckCircle2 className="h-4 w-4" /> Cartela cheia
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-sm font-semibold text-destructive">
                    <AlertTriangle className="h-4 w-4" /> Faltam {pending.length}
                  </span>
                )}
              </div>
              {!full && !alreadyWon && (
                <p className="text-sm">Ainda não saíram: <b>{pending.join(", ")}</b></p>
              )}
              <BingoCard layout={card.layout} marked={marked} pending={pending} numberPool={numberPool} variant="screen" />
              <Button
                className="w-full"
                size="lg"
                onClick={() => mutation.mutate()}
                disabled={!full || alreadyWon || mutation.isPending}
              >
                {mutation.isPending ? "Marcando..." : "Confirmar ganhador"}
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
