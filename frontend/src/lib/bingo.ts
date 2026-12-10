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

/** Acha a cartela digitada pelo operador: número exato (cartelas numeradas) ou parte do nome (por pessoa). */
export function findBingoCard<T extends { card_number?: number | null; user_name?: string | null }>(
  cards: T[], query: string,
): T | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  return (
    cards.find((c) => c.card_number != null && String(c.card_number) === q)
    ?? cards.find((c) => c.card_number == null && (c.user_name ?? "").toLowerCase().includes(q))
    ?? null
  );
}
