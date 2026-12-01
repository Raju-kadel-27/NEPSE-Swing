import { describe, expect, it } from "vitest";
import { matchSymbols } from "./symbol-match";

const opts = [
  { symbol: "NABIL", name: "Nabil Bank Limited" },
  { symbol: "ANBL", name: "Agricultural Nabil Test" },
  { symbol: "AHPC", name: "Arun Valley Hydropower Development Company Limited" },
  { symbol: "AKPL", name: "Arun Kabeli Power Limited" },
  { symbol: "BARUN", name: "Barun Hydropower" },
];

describe("matchSymbols", () => {
  it("returns nothing for an empty query", () => {
    expect(matchSymbols(opts, "  ")).toEqual([]);
  });
  it("ranks symbol prefix, then symbol contains, then name", () => {
    expect(matchSymbols(opts, "arun").map((o) => o.symbol)).toEqual(["BARUN", "AHPC", "AKPL"]);
    expect(matchSymbols(opts, "nab").map((o) => o.symbol)).toEqual(["NABIL", "ANBL"]);
  });
  it("is case-insensitive and caps the list", () => {
    expect(matchSymbols(opts, "a", 2)).toHaveLength(2);
    expect(matchSymbols(opts, "akpl")[0].symbol).toBe("AKPL");
  });
});
