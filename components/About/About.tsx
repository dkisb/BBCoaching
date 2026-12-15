import Image from "next/image";
import AboutClient from "./AboutClient";

export type AboutTranslations = {
  eyebrow: string;
  title: string;
  titleHighlight: string;
  paragraph1: string;
  paragraph2: string;
  getInTouch: string;
  imageAlt: string;
};

type Props = {
  t: AboutTranslations;
};

export default function About({ t }: Props) {
  return (
    <div className="flex flex-col items-start lg:sticky lg:top-24 lg:self-start">
      <span className="section-eyebrow">{t.eyebrow}</span>
      <h2 className="mt-4 section-heading text-[clamp(2.5rem,4.7vw,3.75rem)]">
        {t.title} <span className="text-brand">{t.titleHighlight}</span>
      </h2>

      <div className="relative w-full mt-6 aspect-[19/10] overflow-hidden">
        <Image
          src="/images/about.jpg"
          alt={t.imageAlt}
          fill
          sizes="(min-width: 1280px) 576px, (min-width: 1024px) 46vw, 95vw"
          className="object-cover object-top"
        />
      </div>
      <p className="mt-6 text-slate-700 leading-relaxed">{t.paragraph1}</p>
      <p className="mt-3 text-slate-700 leading-relaxed">{t.paragraph2}</p>
      <AboutClient ctaText={t.getInTouch} />
    </div>
  );
}
