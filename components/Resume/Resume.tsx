"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import TimelineItem, { TimelineItemProps } from "./TimelineItem";
import { cn } from "@/lib/utils";

export type ResumeTranslations = {
  eyebrow: string;
  title: string;
  titleHighlight: string;
  tags: {
    work: string;
    achievement: string;
  };
  showMore: string;
  showLess: string;
  jobs: {
    tms: { role: string; company: string; duration: string };
    bdp: { role: string; company: string; duration: string };
    coaching: { role: string; duration: string; description?: string };
    renauer: { role: string; company: string; duration: string };
  };
  achievements: {
    rookie: { role: string; duration: string };
    nationalChampion: { role: string; duration: string };
    worldChampionship: { role: string; duration: string };
    coachChampion: { role: string; duration: string; description?: string };
    cee: { role: string; duration: string; description?: string };
    cez: { role: string; duration: string; description?: string };
  };
};

const VISIBLE_COUNT = 4;

export default function Resume({ t }: { t: ResumeTranslations }) {
  const [expanded, setExpanded] = useState(false);

  // Ordered reverse-chronologically, work and achievements interleaved into one timeline
  const timeline: TimelineItemProps[] = [
    {
      type: "work",
      tagLabel: t.tags.work,
      role: t.jobs.renauer.role,
      company: t.jobs.renauer.company,
      duration: t.jobs.renauer.duration,
      icon: "/images/renauer-logo.png",
      imageAlt: `${t.jobs.renauer.company} logo`,
    },
    {
      type: "achievement",
      tagLabel: t.tags.achievement,
      role: t.achievements.cee.role,
      duration: t.achievements.cee.duration,
      description: t.achievements.cee.description,
    },
    {
      type: "achievement",
      tagLabel: t.tags.achievement,
      role: t.achievements.cez.role,
      duration: t.achievements.cez.duration,
      description: t.achievements.cez.description,
    },
    {
      type: "work",
      tagLabel: t.tags.work,
      role: t.jobs.coaching.role,
      duration: t.jobs.coaching.duration,
      description: t.jobs.coaching.description,
      icon: "/images/logoDark.png",
      imageAlt: "BB Coaching logo",
    },
    {
      type: "achievement",
      tagLabel: t.tags.achievement,
      role: t.achievements.coachChampion.role,
      duration: t.achievements.coachChampion.duration,
      description: t.achievements.coachChampion.description,
    },
    {
      type: "work",
      tagLabel: t.tags.work,
      role: t.jobs.bdp.role,
      company: t.jobs.bdp.company,
      duration: t.jobs.bdp.duration,
      icon: "/images/bdp-logo.jpg",
      imageAlt: `${t.jobs.bdp.company} logo`,
    },
    {
      type: "achievement",
      tagLabel: t.tags.achievement,
      role: t.achievements.nationalChampion.role,
      duration: t.achievements.nationalChampion.duration,
    },
    {
      type: "achievement",
      tagLabel: t.tags.achievement,
      role: t.achievements.worldChampionship.role,
      duration: t.achievements.worldChampionship.duration,
    },
    {
      type: "work",
      tagLabel: t.tags.work,
      role: t.jobs.tms.role,
      company: t.jobs.tms.company,
      duration: t.jobs.tms.duration,
      icon: "/images/tms-logo.png",
      imageAlt: `${t.jobs.tms.company} logo`,
    },
    {
      type: "achievement",
      tagLabel: t.tags.achievement,
      role: t.achievements.rookie.role,
      duration: t.achievements.rookie.duration,
    },
  ];

  const recent = timeline.slice(0, VISIBLE_COUNT);
  const earlier = timeline.slice(VISIBLE_COUNT);

  return (
    <>
      <div className="flex flex-col items-start">
        <span className="section-eyebrow">{t.eyebrow}</span>
        <h2 className="mt-4 section-heading text-[clamp(2.5rem,4.7vw,3.75rem)]">
          {t.title} <span className="text-brand">{t.titleHighlight}</span>
        </h2>
        <ol className="mt-6 flex w-full flex-1 flex-col">
          {recent.map((item, index) => (
            <li key={item.role} className="flex flex-auto last:flex-none">
              <TimelineItem {...item} isLast={index === recent.length - 1} />
            </li>
          ))}
        </ol>
        {earlier.length > 0 && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            aria-controls="earlier-results"
            className="mt-8 inline-flex h-12 items-center gap-2 text-sm font-bold text-brand hover:underline"
          >
            {expanded ? t.showLess : t.showMore}
            <ChevronDown
              className={cn("size-4 transition-transform", expanded && "rotate-180")}
              aria-hidden="true"
            />
          </button>
        )}
      </div>
      <ol
        id="earlier-results"
        hidden={!expanded}
        className={cn(
          "col-span-full gap-x-8 gap-y-6 border-t border-slate-200 pt-8 sm:grid-cols-2 lg:grid-cols-3",
          expanded && "grid"
        )}
      >
        {earlier.map((item) => (
          <li key={item.role}>
            <TimelineItem {...item} isLast />
          </li>
        ))}
      </ol>
    </>
  );
}
