import Form from "next/form";
import { SymbolInput } from "@/components/symbol-input";
import { Button } from "@/components/ui/button";
import { type Locale, localePath } from "@/lib/i18n/config";
import { home } from "@/lib/i18n/messages/home";
import { cn } from "@/lib/utils";

// "Type the stock you saw on Facebook" box; submits to /check?s=SYMBOL. Picking a suggestion submits.
export function TipCheckForm({ options, defaultValue, autoFocus, lang, className }: {
  options: { symbol: string; name: string }[]; defaultValue?: string; autoFocus?: boolean; lang: Locale; className?: string;
}) {
  const t = home[lang].form;
  return (
    <Form action={localePath(lang, "/check")} className={cn("flex gap-2", className)}>
      <label htmlFor="tip-symbol" className="sr-only">{t.label}</label>
      <SymbolInput id="tip-symbol" name="s" options={options} defaultValue={defaultValue} submitOnPick required autoFocus={autoFocus} placeholder={t.placeholder} />
      <Button type="submit" className="h-11 rounded-xl px-5">{t.submit}</Button>
    </Form>
  );
}
