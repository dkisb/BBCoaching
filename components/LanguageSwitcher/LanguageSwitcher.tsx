"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter, type AppLocale } from "@/i18n/routing";

const languages = [
  { code: "en", name: "English" },
  { code: "hu", name: "Magyar" },
] as const satisfies readonly { code: AppLocale; name: string }[];

export default function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname() || "/";

  return (
    <div className="flex items-center" role="group" aria-label={locale === "hu" ? "Nyelv" : "Language"}>
      {languages.map(({ code, name }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-label={name}
          aria-pressed={code === locale}
          onClick={() => {
            if (code !== locale) router.replace({ pathname }, { locale: code });
          }}
          className="relative size-11 text-xs font-extrabold tracking-wider text-slate-500 hover:text-brand aria-pressed:text-brand aria-pressed:cursor-default last:before:absolute last:before:left-0 last:before:top-1/2 last:before:h-3 last:before:-translate-y-1/2 last:before:rotate-[18deg] last:before:border-l last:before:border-slate-300"
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
