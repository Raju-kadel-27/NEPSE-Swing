"use client";

import { Info } from "lucide-react";
import { useMessages } from "@/components/locale";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { common } from "@/lib/i18n/messages/common";

export function InfoTip({ text, label }: { text: string; label?: string }) {
  const t = useMessages(common);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button type="button" aria-label={label ?? t.whatMeans} className="inline-flex text-muted-foreground/70 hover:text-foreground" onClick={(e) => e.preventDefault()}>
          <Info className="size-3.5" />
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-64">{text}</TooltipContent>
    </Tooltip>
  );
}
