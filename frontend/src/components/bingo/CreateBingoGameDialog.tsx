import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { bingo as bingoApi, collaborators as collaboratorsApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BingoWinnerModeSelect } from "./BingoWinnerModeSelect";

const MAX_NUMBERED_CARDS = 300;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (id: string) => void;
}

export function CreateBingoGameDialog({ open, onOpenChange, onCreated }: Props) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [name, setName] = useState("");
  const [cardMode, setCardMode] = useState<"named" | "numbered">("numbered");
  const [cardCount, setCardCount] = useState("");
  const [winnerMode, setWinnerMode] = useState<"auto" | "manual">("auto");
  const [numberPool, setNumberPool] = useState("99");
  const [winnersTarget, setWinnersTarget] = useState("3");
  const [nearThreshold, setNearThreshold] = useState("2");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");

  const { data: colabs } = useQuery({
    queryKey: ["collaborators"],
    queryFn: () => collaboratorsApi.list(),
    enabled: open && cardMode === "named",
  });

  const people = useMemo(
    () => (colabs ?? [])
      .map((c: Record<string, unknown>) => ({ user_id: c.user_id as string, name: (c.name as string) ?? "—" }))
      .filter((p) => p.user_id),
    [colabs],
  );
  const filtered = useMemo(
    () => people.filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase())),
    [people, search],
  );

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const reset = () => {
    setName(""); setCardMode("numbered"); setCardCount(""); setWinnerMode("auto"); setNumberPool("99"); setWinnersTarget("3"); setNearThreshold("2");
    setSelected(new Set()); setSearch("");
  };

  const winners = parseInt(winnersTarget) || 0;
  const numbered = cardMode === "numbered";
  const count = parseInt(cardCount) || 0;
  const totalCards = numbered ? count : selected.size;
  const countValid = !numbered || (count >= 1 && count <= MAX_NUMBERED_CARDS);
  const canSubmit = name.trim() !== "" && totalCards >= 1 && countValid && winners >= 1 && winners <= totalCards;

  const mutation = useMutation({
    mutationFn: () => bingoApi.createGame({
      name: name.trim(),
      number_pool: parseInt(numberPool),
      winners_target: winners,
      near_threshold: parseInt(nearThreshold),
      card_mode: cardMode,
      winner_mode: winnerMode,
      ...(numbered ? { card_count: count } : { participant_user_ids: [...selected] }),
    }),
    onSuccess: (game) => {
      queryClient.invalidateQueries({ queryKey: ["bingo-games"] });
      toast({ title: "Jogo criado", description: `${totalCards} cartela(s) gerada(s).` });
      reset();
      onOpenChange(false);
      onCreated?.(game.id);
    },
    onError: (err: Error) => toast({ title: "Erro ao criar jogo", description: err.message, variant: "destructive" }),
  });

  const handleClose = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Novo jogo de bingo</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Nome do jogo</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Confraternização 2026" />
          </div>

          <div className="space-y-1.5">
            <Label>Tipo de cartela</Label>
            <Select value={cardMode} onValueChange={(v) => setCardMode(v as "named" | "numbered")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="numbered">Cartelas numeradas</SelectItem>
                <SelectItem value="named">Por pessoa</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {numbered
                ? "Cada cartela tem um número. Distribua na sorte e anuncie o ganhador pelo número da cartela."
                : "Cada pessoa recebe uma cartela com o nome dela e acompanha o jogo na tela Bingo."}
            </p>
          </div>

          <BingoWinnerModeSelect value={winnerMode} onChange={setWinnerMode} />

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Monte de números</Label>
              <Select value={numberPool} onValueChange={setNumberPool}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">1 a 30</SelectItem>
                  <SelectItem value="60">1 a 60</SelectItem>
                  <SelectItem value="90">1 a 90</SelectItem>
                  <SelectItem value="99">1 a 99</SelectItem>
                  <SelectItem value="120">1 a 120</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Ganhadores</Label>
              <Input type="number" min={1} value={winnersTarget} onChange={(e) => setWinnersTarget(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Avisar quando</Label>
              <Select value={nearThreshold} onValueChange={setNearThreshold}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Faltando 1</SelectItem>
                  <SelectItem value="2">Faltando 1 e 2</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {parseInt(numberPool) === 30 ? (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              ⚠️ Com monte de 30, é comum vários baterem a cartela juntos no fim (mais empates). Prefira <b>60</b> ou mais para espalhar os números.
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Montes maiores espalham os números e reduzem a chance de empates no fim.
            </p>
          )}

          {numbered ? (
          <div className="space-y-1.5">
            <Label htmlFor="bingo-card-count">Quantidade de cartelas</Label>
            <Input
              id="bingo-card-count"
              type="number"
              min={1}
              max={MAX_NUMBERED_CARDS}
              value={cardCount}
              onChange={(e) => setCardCount(e.target.value)}
              placeholder="Ex: 40"
            />
            {cardCount !== "" && !countValid && (
              <p className="text-xs text-destructive">Informe de 1 a {MAX_NUMBERED_CARDS} cartelas.</p>
            )}
            {countValid && winners > count && count > 0 && (
              <p className="text-xs text-destructive">O nº de ganhadores não pode ser maior que o de cartelas.</p>
            )}
          </div>
          ) : (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label>Participantes</Label>
              <span className="text-xs text-muted-foreground">{selected.size} selecionado(s)</span>
            </div>
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar pessoa..." />
            <ScrollArea className="h-48 rounded-md border">
              <div className="p-1">
                {filtered.map((p) => (
                  <label key={p.user_id} className="flex items-center gap-2 rounded px-2 py-1.5 text-sm cursor-pointer hover:bg-muted/50">
                    <Checkbox checked={selected.has(p.user_id)} onCheckedChange={() => toggle(p.user_id)} />
                    <span>{p.name}</span>
                  </label>
                ))}
                {filtered.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">Nenhuma pessoa.</p>}
              </div>
            </ScrollArea>
            {winners > selected.size && selected.size > 0 && (
              <p className="text-xs text-destructive">O nº de ganhadores não pode ser maior que o de participantes.</p>
            )}
          </div>
          )}
        </div>
        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => handleClose(false)}>Cancelar</Button>
          <Button onClick={() => mutation.mutate()} disabled={!canSubmit || mutation.isPending}>
            {mutation.isPending ? "Gerando cartelas..." : "Criar jogo"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
