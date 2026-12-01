"use client";

import { Dialog } from "radix-ui";
import { useState } from "react";
import { AmountPicker } from "@/components/amount";
import { useMessages } from "@/components/locale";
import { useHydrated, useStored } from "@/components/stored";
import { Button } from "@/components/ui/button";
import { simple } from "@/lib/i18n/messages/simple";
import { cn } from "@/lib/utils";

const KEY = "nepse-swing:welcomed";

// First visit: three short screens (what we do, what we don't, how much you'll put in), then never again.
export function Welcome() {
  const t = useMessages(simple).welcome;
  const hydrated = useHydrated();
  const [seen, setSeen] = useStored(KEY, "");
  const [step, setStep] = useState(0);
  const open = hydrated && !seen;
  const last = step === t.steps.length - 1;
  const done = () => setSeen("1");
  const s = t.steps[step];

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && done()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby="welcome-text"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-md rounded-3xl border bg-card p-6 shadow-2xl outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-6 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2"
        >
          <div className="mb-5 flex gap-1.5" aria-hidden>
            {t.steps.map((_, i) => <span key={i} className={cn("h-1.5 flex-1 rounded-full transition-colors duration-300", i <= step ? "bg-primary" : "bg-muted")} />)}
          </div>
          <div key={step} className="animate-rise space-y-3">
            <Dialog.Title className="text-2xl font-bold tracking-tight">{s.title}</Dialog.Title>
            <p id="welcome-text" className="leading-relaxed text-muted-foreground">{s.text}</p>
            {last && <AmountPicker className="pt-2" />}
          </div>
          <div className="mt-6 flex items-center gap-2">
            {step > 0 ? (
              <Button variant="ghost" onClick={() => setStep(step - 1)}>{t.back}</Button>
            ) : (
              <Button variant="ghost" onClick={done}>{t.skip}</Button>
            )}
            <Button className="ml-auto h-11 rounded-xl px-6" onClick={() => (last ? done() : setStep(step + 1))}>{last ? t.start : t.next}</Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
