// components/Hero/HeroClient.tsx
"use client";

import { ArrowUpRight } from "lucide-react";
import { smoothScrollTo } from "@/helper";

type Props = {
  ctaText: string;
  note: string;
};

export default function HeroClient({ ctaText, note }: Props) {
  return (
    <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
      <a
        href="#contact"
        className="btn-race h-14 px-9"
        onClick={(e) => {
          e.preventDefault();
          smoothScrollTo("contact", { offset: -100, duration: 800 });
        }}
      >
        {ctaText}
        <ArrowUpRight className="size-5" aria-hidden="true" />
      </a>
      <small className="text-sm font-semibold text-slate-500">{note}</small>
    </div>
  );
}
