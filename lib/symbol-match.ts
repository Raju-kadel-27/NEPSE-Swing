// Ranking for the stock search box suggestions.
export type SymbolOption = { symbol: string; name: string };

export const MAX_SHOWN = 8;

// Symbol prefix first, then symbol contains, then company name contains.
export function matchSymbols(options: SymbolOption[], query: string, max = MAX_SHOWN): SymbolOption[] {
  const q = query.trim().toUpperCase();
  if (!q) return [];
  const rank = (o: SymbolOption) => (o.symbol.startsWith(q) ? 0 : o.symbol.includes(q) ? 1 : o.name.toUpperCase().includes(q) ? 2 : 3);
  return options
    .map((o) => ({ o, r: rank(o) }))
    .filter((x) => x.r < 3)
    .sort((a, b) => a.r - b.r || a.o.symbol.localeCompare(b.o.symbol))
    .slice(0, max)
    .map((x) => x.o);
}
