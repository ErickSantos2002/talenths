import { useState } from "react";
import { cn } from "@/lib/utils";

const RECENT = 6;

interface Props {
  draws: { number: number; draw_order: number }[];
}

export function BingoDrawHistory({ draws }: Props) {
  const [showAll, setShowAll] = useState(false);
  if (draws.length === 0) return null;

  const ordered = [...draws].sort((a, b) => a.draw_order - b.draw_order);
  const recent = ordered.slice(-RECENT).reverse();

  return (
    <div className="mt-4 rounded-lg border bg-muted/30 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Últimos sorteados</p>
        <button
          type="button"
          className="text-xs font-medium text-primary hover:underline"
          onClick={() => setShowAll((v) => !v)}
          aria-expanded={showAll}
        >
          {showAll ? "Esconder lista" : `Ver todos (${ordered.length})`}
        </button>
      </div>
      <ol aria-label="Últimos sorteados" className="flex flex-wrap items-center gap-2">
        {recent.map((d, i) => (
          <li
            key={d.draw_order}
            title={i === 0 ? "Número atual" : `${i} sorteio(s) atrás`}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full font-bold tabular-nums",
              i === 0 ? "h-11 w-11 bg-blue-600 text-lg text-white" : "border bg-background text-sm text-foreground",
            )}
          >
            {d.number}
          </li>
        ))}
      </ol>
      {showAll && (
        <ol aria-label="Todos os sorteados" className="mt-3 grid grid-cols-5 gap-1.5 sm:grid-cols-8">
          {ordered.map((d) => (
            <li key={d.draw_order} className="flex flex-col items-center rounded-md border bg-background py-1">
              <span className="text-[10px] text-muted-foreground">{d.draw_order}º</span>
              <span className="text-sm font-bold tabular-nums">{d.number}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
