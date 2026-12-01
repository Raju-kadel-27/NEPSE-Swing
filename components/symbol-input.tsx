"use client";

import { Search } from "lucide-react";
import { useId, useMemo, useRef, useState } from "react";
import { matchSymbols, type SymbolOption } from "@/lib/symbol-match";
import { cn } from "@/lib/utils";

// Search box with our own suggestion list (the native datalist renders off to the side in some browsers).
export function SymbolInput({ id, name, options, value: controlled, onValueChange, defaultValue = "", onPick, submitOnPick, placeholder, required, autoFocus, disabled, invalid, describedBy, className }: {
  id: string; name?: string; options: SymbolOption[];
  value?: string; onValueChange?: (v: string) => void; defaultValue?: string;
  onPick?: (symbol: string) => void; submitOnPick?: boolean;
  placeholder?: string; required?: boolean; autoFocus?: boolean; disabled?: boolean; invalid?: boolean; describedBy?: string; className?: string;
}) {
  const [own, setOwn] = useState(defaultValue);
  const value = controlled ?? own;
  const setValue = (v: string) => { if (controlled === undefined) setOwn(v); onValueChange?.(v); };
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const matches = useMemo(() => matchSymbols(options, value), [options, value]);
  const shown = open && matches.length > 0;

  const pick = (o: SymbolOption) => {
    setValue(o.symbol);
    setOpen(false);
    setActive(-1);
    onPick?.(o.symbol);
    if (submitOnPick && input.current) {
      input.current.value = o.symbol;
      input.current.form?.requestSubmit();
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!matches.length) return;
      e.preventDefault();
      setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + matches.length) % matches.length);
    } else if (e.key === "Enter" && shown && active >= 0) {
      e.preventDefault();
      pick(matches[active]);
    } else if (e.key === "Escape" && shown) {
      e.preventDefault();
      setOpen(false);
      setActive(-1);
    }
  };

  return (
    <div className={cn("relative min-w-0 flex-1", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        ref={input}
        id={id}
        name={name}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={shown}
        aria-controls={listId}
        aria-activedescendant={shown && active >= 0 ? `${listId}-${active}` : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        required={required}
        autoFocus={autoFocus}
        disabled={disabled}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        value={value}
        onChange={(e) => { setValue(e.target.value); setOpen(true); setActive(-1); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        className="h-11 w-full rounded-xl border border-input bg-background pr-3 pl-9 text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
      />
      <ul
        id={listId}
        role="listbox"
        hidden={!shown}
        className="absolute inset-x-0 top-full z-50 mt-1.5 max-h-80 overflow-y-auto rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg"
      >
        {matches.map((o, i) => (
          <li
            key={o.symbol}
            id={`${listId}-${i}`}
            role="option"
            aria-selected={i === active}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => pick(o)}
            onMouseEnter={() => setActive(i)}
            className={cn("flex cursor-pointer items-baseline gap-2 rounded-lg px-3 py-2", i === active && "bg-accent text-accent-foreground")}
          >
            <span className="shrink-0 font-semibold">{o.symbol}</span>
            <span className="truncate text-sm text-muted-foreground">{o.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
