import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// Shared 1200x630 frame for share images; ImageResponse only supports flexbox and inline styles.
export const OG_SIZE = { width: 1200, height: 630 };

const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));
const [latin, latinBold] = await Promise.all(["NotoSans-Regular.ttf", "NotoSans-Bold.ttf"].map(font));

// Latin-only subset with a real bold; cards are English-only (see the image routes).
export const OG_OPTIONS = {
  ...OG_SIZE,
  fonts: [
    { name: "Noto Sans", data: latin, weight: 400 as const, style: "normal" as const },
    { name: "Noto Sans", data: latinBold, weight: 700 as const, style: "normal" as const },
  ],
};

export const OG = { bg: "#0b1020", card: "#151c33", text: "#f4f6fb", muted: "#9aa3bd", primary: "#5b8cff", success: "#34d399", danger: "#f87171", warning: "#fbbf24" };

function Logo() {
  return (
    <svg width="56" height="56" viewBox="0 0 32 32">
      <rect width="32" height="32" rx="9" fill="#4f6df5" />
      <rect x="5" y="15" width="22" height="8" rx="2" fill="white" fillOpacity="0.22" />
      <path d="M7 10l5 3.5 4 6.5 3-4 6 -7" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="20" r="2.4" fill="#6ee7a8" />
    </svg>
  );
}

export function OgFrame({ children, footer }: { children: React.ReactNode; footer: string }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: OG.bg, color: OG.text, padding: "48px 64px", fontSize: 28, fontFamily: "Noto Sans" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <Logo />
        <div style={{ display: "flex", fontSize: 34, fontWeight: 700 }}>
          NEPSE<span style={{ color: OG.primary, marginLeft: 10 }}>Swing</span>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>{children}</div>
      <div style={{ display: "flex", justifyContent: "space-between", color: OG.muted, fontSize: 24 }}>
        <span>{footer}</span>
        <span>{SITE_URL.replace(/^https?:\/\//, "") || SITE_NAME}</span>
      </div>
    </div>
  );
}
