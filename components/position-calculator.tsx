"use client";

import { Calculator } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { npr, num } from "@/lib/format";
import { DEFAULT_RISK_PCT, MAX_POSITION_PCT, positionSize } from "@/lib/position-size";

const CAPITAL_KEY = "nepse-swing:capital";
const DEFAULT_CAPITAL = "100000";

// The visitor's saved capital; storage can be blocked, so failures fall back to the default.
const readCapital = () => {
  try { return localStorage.getItem(CAPITAL_KEY) ?? DEFAULT_CAPITAL; } catch { return DEFAULT_CAPITAL; }
};
const onStorage = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};
const RISK_CHOICES = [1, 2, 3];

function NumberField({ id, label, value, onChange, prefix }: { id: string; label: string; value: string; onChange: (v: string) => void; prefix?: string }) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-xs text-muted-foreground">{label}</label>
      <div className="flex h-10 items-center rounded-lg border border-input bg-background px-3 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
        {prefix && <span className="mr-1.5 text-sm text-muted-foreground">{prefix}</span>}
        <input id={id} inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} className="w-full min-w-0 bg-transparent text-base tabular-nums outline-none" />
      </div>
    </div>
  );
}

const parse = (s: string) => Number(s.replace(/[, ]/g, ""));

// "How much should I put in?": shares to buy so hitting the stop costs about 1-3% of your money.
export function PositionCalculator({ symbol, entry, stop }: { symbol: string; entry: number; stop: number }) {
  const saved = useSyncExternalStore(onStorage, readCapital, () => DEFAULT_CAPITAL);
  const [edited, setEdited] = useState<string | null>(null);
  const capital = edited ?? saved;
  const [riskPct, setRiskPct] = useState(DEFAULT_RISK_PCT);
  const [buy, setBuy] = useState(String(Math.round(entry)));
  const [stopAt, setStopAt] = useState(String(Math.round(stop * 10) / 10));

  const updateCapital = (v: string) => {
    setEdited(v);
    try { localStorage.setItem(CAPITAL_KEY, v); } catch {}
  };

  const cap = parse(capital), price = parse(buy), stopPrice = parse(stopAt);
  const size = positionSize({ capital: cap, entry: price, stop: stopPrice, riskPct });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Calculator className="size-4 text-primary" /> How much should I put in?</CardTitle>
        <CardDescription>Size the trade so that if {symbol} hits the stop-loss, you lose only a small part of your money.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <NumberField id="calc-capital" label="All the money you invest in shares" prefix="Rs" value={capital} onChange={updateCapital} />
          <NumberField id="calc-buy" label="Your buy price" prefix="Rs" value={buy} onChange={setBuy} />
          <NumberField id="calc-stop" label="Sell if it closes below" prefix="Rs" value={stopAt} onChange={setStopAt} />
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">Most I&apos;m willing to lose on this trade:</span>
          <ToggleGroup type="single" variant="outline" value={String(riskPct)} onValueChange={(v) => v && setRiskPct(Number(v))} aria-label="Risk per trade">
            {RISK_CHOICES.map((r) => <ToggleGroupItem key={r} value={String(r)} className="px-3 tabular-nums">{r}%</ToggleGroupItem>)}
          </ToggleGroup>
        </div>

        <div className="rounded-xl bg-muted/50 p-4" aria-live="polite">
          {!size ? (
            <p className="text-sm text-muted-foreground">Enter your money, a buy price, and a stop-loss below the buy price.</p>
          ) : size.shares === 0 ? (
            <p className="text-sm">At Rs {num(price)} a share, {npr(cap)} is not enough to buy even one share within these limits.</p>
          ) : (
            <div className="space-y-2">
              <p className="text-2xl font-semibold tracking-tight tabular-nums">
                Buy about {size.shares.toLocaleString("en-IN")} shares <span className="text-base font-normal text-muted-foreground">({npr(size.amount)})</span>
              </p>
              <p className="text-sm">
                If it closes below Rs {num(stopPrice)} and you sell, you lose about <span className="font-semibold text-destructive tabular-nums">{npr(size.lossAtStop)}</span>{" "}
                ({num(size.lossPct, 1)}% of your money), fees included.
              </p>
              {size.capped && (
                <p className="text-xs text-muted-foreground">
                  The stop-loss alone would allow {size.riskShares.toLocaleString("en-IN")} shares, but we cap any one stock at {MAX_POSITION_PCT}% of your money so a single bad news day can&apos;t hurt you badly.
                </p>
              )}
            </div>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Remember T+3: you can only sell 3 trading days after buying, so a fast fall can take the price below your stop before you can act.
        </p>
      </CardContent>
    </Card>
  );
}
