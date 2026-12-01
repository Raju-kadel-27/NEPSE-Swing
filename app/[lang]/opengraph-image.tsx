import { ImageResponse } from "next/og";
import { OG, OG_OPTIONS, OG_SIZE, OgFrame } from "@/components/og-frame";
import { LOCALES } from "@/lib/i18n/config";
import { stock } from "@/lib/i18n/messages/stock";

export const alt = stock.en.og.siteAlt;
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

// Card stays English for both languages: Satori can't shape Devanagari (vowel signs and conjuncts render out of order).
export default async function Image() {
  const t = stock.en.og;
  const chips = [
    { label: t.chips.buy, color: OG.primary },
    { label: t.chips.stop, color: OG.danger },
    { label: t.chips.target, color: OG.success },
    { label: t.chips.pump, color: OG.warning },
  ];
  return new ImageResponse(
    (
      <OgFrame footer={t.siteFooter}>
        <div style={{ display: "flex", fontSize: 68, fontWeight: 700, lineHeight: 1.15, maxWidth: 1000 }}>{t.siteTitle}</div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 30, color: OG.muted, maxWidth: 1000 }}>{t.siteText}</div>
        <div style={{ display: "flex", gap: 16, marginTop: 40 }}>
          {chips.map((c) => (
            <div key={c.label} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", borderRadius: 14, background: OG.card, fontSize: 26 }}>
              <div style={{ width: 12, height: 12, borderRadius: 6, background: c.color }} />
              {c.label}
            </div>
          ))}
        </div>
      </OgFrame>
    ),
    OG_OPTIONS,
  );
}
