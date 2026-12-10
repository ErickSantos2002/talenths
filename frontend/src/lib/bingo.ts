/** Faixa de números de cada uma das 10 colunas da cartela. Espelha `column_ranges` do backend. */
export function bingoColumnRanges(pool: number): [number, number][] {
  if (pool === 99) {
    return [[1, 9], ...Array.from({ length: 9 }, (_, i) => [(i + 1) * 10, (i + 1) * 10 + 9] as [number, number])];
  }
  const per = Math.floor(pool / 10);
  return Array.from({ length: 10 }, (_, c) => [c * per + 1, c * per + per] as [number, number]);
}

export function bingoCardLabel(c: { card_number?: number | null; user_name?: string | null }): string {
  return c.card_number != null ? `Cartela ${c.card_number}` : c.user_name ?? "—";
}
