// components/Hero/Hero.tsx
import Image from "next/image";
import HeroClient from "./HeroClient";

export type HeroTranslations = {
  eyebrow: string;
  title: string;
  titleHighlight: string;
  subtitle: string;
  readMore: string;
  replay: string;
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
        className="relative isolate bg-white pt-16 text-navy lg:pt-20"
      >
        <div className="hero-photo">
          <Image
            src="/images/cez.jpg"
            alt={t.imageAlt}
            fill
            priority
            sizes="(min-width: 1024px) 84vw, 100vw"
            className="object-cover object-[55%_40%]"
          />
          <div className="hero-shade absolute inset-0" aria-hidden="true" />
        </div>
        <p className="race-label absolute bottom-[3.5vw] right-8 hidden text-navy lg:flex">{t.imageCaption}</p>

        <div className="section-container">
          <div className="hero-copy">
            <p className="race-label text-slate-700 max-[370px]:text-[10px]">{t.eyebrow}</p>
            <h1 className="hero-title font-display font-extrabold uppercase italic tracking-[-0.02em]">
              {t.title}
              <br />
              <em className="text-brand">{t.titleHighlight}</em>
            </h1>
            <p className="mt-5 text-pretty max-w-[42ch] text-base leading-relaxed text-slate-700 sm:text-lg lg:max-w-[37ch]">{t.subtitle}</p>
            <HeroClient ctaText={t.readMore} note={t.ctaNote} replay={t.replay} />
          </div>
        </div>
      </section>

      <div className="proof-cut relative border-b border-slate-200 bg-paper text-navy">
        <div className="section-container grid grid-cols-2 items-center gap-x-4 gap-y-6 py-7 sm:grid-cols-4 lg:py-9">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="flex flex-col gap-1 xl:flex-row xl:items-center xl:gap-4 sm:border-r sm:border-navy/15 sm:pr-3"
            >
              <b className="font-display text-brand text-[clamp(2.2rem,4vw,3.4rem)] font-extrabold uppercase italic leading-none tracking-[-0.02em]">
                {stat.title}
              </b>
              <span className="whitespace-pre-line text-xs font-semibold leading-snug sm:text-sm">{stat.description}</span>
            </div>
          ))}
          <div className="flex flex-col items-start gap-2 sm:items-center">
            <span className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-slate-600">
              {t.partnerPrefix}
            </span>
            <Image
              src="/images/sportgarage.svg"
              alt="SportGarage CZ"
              width={360}
              height={100}
              className="h-auto w-32 max-w-full brightness-50 contrast-[1.35] lg:w-44"
            />
          </div>
        </div>
      </div>
    </>
  );
}
