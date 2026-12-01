import { Search } from "lucide-react";
import Form from "next/form";
import { Button } from "@/components/ui/button";
import { type Locale, localePath } from "@/lib/i18n/config";
import { home } from "@/lib/i18n/messages/home";
import { cn } from "@/lib/utils";

// "Type the stock you saw on Facebook" box; submits to /check?s=SYMBOL. Symbols feed the browser's autocomplete.
export function TipCheckForm({ options, defaultValue, autoFocus, lang, className }: {
  options: { symbol: string; name: string }[]; defaultValue?: string; autoFocus?: boolean; lang: Locale; className?: string;
}) {
  const t = home[lang].form;
  return (
    <Form action={localePath(lang, "/check")} className={cn("flex gap-2", className)}>
      <label htmlFor="tip-symbol" className="sr-only">{t.label}</label>
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          id="tip-symbol"
          name="s"
          list="tip-symbols"
          required
          autoFocus={autoFocus}
          autoComplete="off"
          autoCapitalize="characters"
          defaultValue={defaultValue}
          placeholder={t.placeholder}
          className="h-11 w-full rounded-xl border border-input bg-background pr-3 pl-9 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        <datalist id="tip-symbols">
          {options.map((o) => <option key={o.symbol} value={o.symbol}>{o.name}</option>)}
        </datalist>
      </div>
      <Button type="submit" className="h-11 rounded-xl px-5">{t.submit}</Button>
    </Form>
  );
}
