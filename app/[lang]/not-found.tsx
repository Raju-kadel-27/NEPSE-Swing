import Link from "next/link";
import { localePath } from "@/lib/i18n/config";
import { common } from "@/lib/i18n/messages/common";
import { getLang } from "@/lib/i18n/server";

export default async function NotFound() {
  const lang = await getLang();
  const t = common[lang].notFound;
  return (
    <div className="mx-auto max-w-md space-y-3 py-16 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">{t.title}</h1>
      <p className="text-muted-foreground">{t.text}</p>
      <Link href={localePath(lang, "/")} className="inline-block font-medium text-primary underline-offset-4 hover:underline">{t.back}</Link>
    </div>
  );
}
