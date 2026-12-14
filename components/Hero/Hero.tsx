// components/Hero/Hero.tsx
import Image from "next/image";
import HeroClient from "./HeroClient";

export type HeroTranslations = {
  eyebrow: string;
  title: string;
  titleHighlight: string;
  subtitle: string;
  readMore: string;
  ctaNote: string;
  imageAlt: string;
  imageCaption: string;
  partnerPrefix: string;
  stat1Title: string;
  stat1Description: string;
  stat2Title: string;
  stat2Description: string;
  stat3Title: string;
  stat3Description: string;
};

export default function Hero({ t }: { t: HeroTranslations }) {
  const stats = [
    { title: t.stat1Title, description: t.stat1Description },
    { title: t.stat2Title, description: t.stat2Description },
    { title: t.stat3Title, description: t.stat3Description },
  ];

  return (
    <>
      <section
        id="hero"
        className="relative isolate flex min-h-[min(100svh,60rem)] items-end overflow-hidden bg-navy text-white lg:items-center"
      >
        <div className="absolute inset-x-0 top-0 -z-20 h-[92vw] max-h-[42rem] lg:inset-y-0 lg:left-auto lg:h-auto lg:max-h-none lg:w-[84%]">
          <Image
            src="/images/cez.jpg"
            alt={t.imageAlt}
            fill
            priority
            sizes="(min-width: 1024px) 84vw, 100vw"
            className="object-cover object-[55%_40%]"
          />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy to-transparent lg:hidden" aria-hidden="true" />
        </div>
        <div className="hero-shade absolute inset-0 -z-10" aria-hidden="true" />

        <div className="section-container w-full pb-20 pt-[70vw] sm:pt-[60vw] lg:py-40">
          <p className="race-label text-white [text-shadow:0_1px_5px_#061931]">{t.eyebrow}</p>
          <h1 className="mt-5 font-display text-[clamp(3.4rem,15.5vw,9rem)] font-extrabold uppercase italic leading-[0.91] tracking-[-0.02em] lg:text-[clamp(5rem,8.6vw,9rem)]">
            {t.title}
            <br />
            <em className="text-yellow">{t.titleHighlight}</em>
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-[#f2f5fc] sm:text-lg">{t.subtitle}</p>
          <HeroClient ctaText={t.readMore} note={t.ctaNote} />
        </div>

        <p className="race-label absolute bottom-16 right-8 hidden text-white lg:flex">{t.imageCaption}</p>
      </section>

      <div className="proof-cut relative -mt-10 bg-paper text-navy lg:-mt-[3.5vw]">
        <div className="section-container flex flex-wrap items-center gap-x-6 gap-y-8 pb-10 pt-16 lg:flex-nowrap lg:justify-between lg:pb-12 lg:pt-[5vw]">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="flex min-w-[6.5rem] flex-1 flex-col gap-2 lg:flex-row lg:items-center lg:gap-4 lg:border-r lg:border-navy/20 lg:pr-6"
            >
              <b className="font-display text-[clamp(2.2rem,7vw,3.4rem)] font-extrabold uppercase italic leading-none tracking-[-0.02em]">
                {stat.title}
              </b>
              <span className="whitespace-pre-line text-xs font-semibold leading-snug sm:text-sm">{stat.description}</span>
            </div>
          ))}
          <div className="flex w-full items-center gap-4 lg:w-auto lg:flex-none">
            <span className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-slate-600">
              {t.partnerPrefix}
            </span>
            <Image
              src="/images/sportgarage.svg"
              alt="SportGarage CZ"
              width={360}
              height={100}
              className="h-auto w-36 brightness-50 contrast-[1.35] lg:w-44"
            />
          </div>
        </div>
      </div>
    </>
  );
}
