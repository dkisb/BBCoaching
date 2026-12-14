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
    <div>
      <span className="section-eyebrow">{t.eyebrow}</span>
      <h2 className="mt-4 section-heading">
        {t.title} <span className="text-brand">{t.titleHighlight}</span>
      </h2>

      <div className="relative mt-6 aspect-[2/1] overflow-hidden">
        <Image
          src="/images/about.jpg"
          alt={t.imageAlt}
          fill
          sizes="(min-width: 1280px) 576px, (min-width: 1024px) 46vw, 95vw"
          className="object-cover object-[50%_30%]"
        />
      </div>
      <p className="mt-6 text-slate-700 leading-relaxed">{t.paragraph1}</p>
      <p className="mt-3 text-slate-700 leading-relaxed">{t.paragraph2}</p>
      <AboutClient ctaText={t.getInTouch} />
    </div>
  );
}
