import { ImageResponse } from "next/og";
import { OG, OG_SIZE, OgFrame } from "@/components/og-frame";
import { getMeta, getPicks } from "@/lib/data";
import { longDate, num, pctFrom } from "@/lib/format";
import { DEFAULT_HORIZON, HORIZONS } from "@/lib/horizon";
import { stockShare } from "@/lib/share";
import type { Pick } from "@/lib/types";

export const alt = "Buy range, stop-loss and target for this NEPSE stock";
export const size = OG_SIZE;
export const contentType = "image/png";

export async function generateStaticParams() {
  return (await getMeta()).symbols.map((symbol) => ({ symbol }));
}

const SIGNAL_COLOR: Record<Pick["signal"], string> = { ready: OG.success, breakout: OG.primary, wait: OG.warning, not_yet: OG.muted, avoid: OG.danger };

function Cell({ label, value, sub, color }: { label: string; value: string; sub?: string; color?: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "20px 24px", borderRadius: 18, background: OG.card }}>
      <span style={{ color: OG.muted, fontSize: 24 }}>{label}</span>
      <span style={{ fontSize: 44, fontWeight: 700, color: color ?? OG.text }}>{value}</span>
      {sub && <span style={{ fontSize: 22, color: color ?? OG.muted }}>{sub}</span>}
    </div>
  );
}

export default async function Image({ params }: { params: Promise<{ symbol: string }> }) {
  const symbol = (await params).symbol.toUpperCase();
  const [picks, meta] = await Promise.all([getPicks(DEFAULT_HORIZON), getMeta()]);
  const p = picks.find((x) => x.symbol === symbol);
  if (!p) {
    return new ImageResponse(<OgFrame><div style={{ display: "flex", fontSize: 72, fontWeight: 700 }}>{symbol}</div></OgFrame>, size);
  }
  const { label, caution } = stockShare(p, DEFAULT_HORIZON);
  const color = caution ? OG.warning : SIGNAL_COLOR[p.signal];
  return new ImageResponse(
    (
      <OgFrame footer={`Not a tip. Prices as of ${longDate(meta.asOf)} close.`}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 760 }}>
            <span style={{ fontSize: 80, fontWeight: 700, lineHeight: 1 }}>{p.symbol}</span>
            <span style={{ fontSize: 30, color: OG.muted, marginTop: 8 }}>{p.name.length > 48 ? p.name.slice(0, 47) + "…" : p.name}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
            <span style={{ fontSize: 60, fontWeight: 700 }}>Rs {num(p.price)}</span>
            <span style={{ display: "flex", marginTop: 8, padding: "6px 18px", borderRadius: 999, fontSize: 26, fontWeight: 700, color: OG.bg, background: color }}>{label}</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 18, marginTop: 36 }}>
          <Cell label="Buy at" value={`${num(p.entryLow, 0)}–${num(p.entryHigh, 0)}`} sub={`for a ${HORIZONS[DEFAULT_HORIZON].adj} hold`} />
          <Cell label="Sell if below" value={num(p.stopLoss)} sub={`${pctFrom(p.stopLoss, p.entryHigh).toFixed(1)}%`} color={OG.danger} />
          <Cell label="Take profit" value={num(p.target)} sub={`+${pctFrom(p.target, p.entryHigh).toFixed(1)}%`} color={OG.success} />
        </div>
      </OgFrame>
    ),
    size,
  );
}
