import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type WinnerMode = "auto" | "manual";

interface Props {
  value: WinnerMode;
  onChange: (value: WinnerMode) => void;
}

export function BingoWinnerModeSelect({ value, onChange }: Props) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor="bingo-winner-mode">Quem decide o ganhador?</Label>
      <Select value={value} onValueChange={(v) => onChange(v as WinnerMode)}>
        <SelectTrigger id="bingo-winner-mode"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="auto">O sistema avisa e decide (com desempate)</SelectItem>
          <SelectItem value="manual">Eu marco na hora (manual)</SelectItem>
        </SelectContent>
      </Select>
      <p className="text-xs text-muted-foreground">
        {value === "manual"
          ? "O sistema só sorteia. Quando alguém gritar BINGO, use Marcar ganhador: a cartela é conferida antes de confirmar."
          : "Quando uma cartela fecha, o sistema mostra o ganhador. Se várias fecham juntas, o d20 desempata."}
      </p>
    </div>
  );
}
