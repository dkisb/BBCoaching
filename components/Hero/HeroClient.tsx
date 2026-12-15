// components/Hero/HeroClient.tsx
"use client";

import { ArrowUpRight, CirclePlay } from "lucide-react";
import { smoothScrollTo } from "@/helper";

type Props = {
  ctaText: string;
  note: string;
  replay: string;
};

export default function HeroClient({ ctaText, note, replay }: Props) {
  return (
    <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
      <a
        href="#contact"
        className="btn-race h-13 px-6 text-xs sm:text-sm"
        onClick={(e) => {
          e.preventDefault();
          smoothScrollTo("contact", { offset: -100, duration: 800 });
        }}
      >
        {ctaText}
        <ArrowUpRight className="size-5" aria-hidden="true" />
      </a>
      <a
        href="#replay"
        className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        <CirclePlay className="size-5" aria-hidden="true" />
        {replay}
      </a>
      <small className="basis-full text-sm font-medium text-slate-600">{note}</small>
    </div>
  );
}
