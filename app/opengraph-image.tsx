import { ImageResponse } from "next/og";
import { OG, OG_SIZE, OgFrame } from "@/components/og-frame";

export const alt = "NEPSE Swing: check any NEPSE stock before you buy a tip";
export const size = OG_SIZE;
export const contentType = "image/png";

const CHIPS = [
  { label: "Buy range", color: OG.primary },
  { label: "Stop-loss", color: OG.danger },
  { label: "Profit target", color: OG.success },
  { label: "Pump warnings", color: OG.warning },
];

export default function Image() {
  return new ImageResponse(
    (
      <OgFrame>
        <div style={{ display: "flex", fontSize: 68, fontWeight: 700, lineHeight: 1.1, maxWidth: 1000 }}>Saw a NEPSE stock tipped on Facebook? Check it first.</div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 30, color: OG.muted, maxWidth: 1000 }}>
          Real numbers, not tips: where to buy, where to cut a loss, and how often trades like it actually made money.
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 40 }}>
          {CHIPS.map((c) => (
            <div key={c.label} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", borderRadius: 14, background: OG.card, fontSize: 26 }}>
              <div style={{ width: 12, height: 12, borderRadius: 6, background: c.color }} />
              {c.label}
            </div>
          ))}
        </div>
      </OgFrame>
    ),
    size,
  );
}
