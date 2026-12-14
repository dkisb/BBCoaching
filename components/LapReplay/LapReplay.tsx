import LapReplayFrame from "./LapReplayFrame";

export type ReplayTranslations = {
  eyebrow: string;
  title: string;
  titleHighlight: string;
  intro: string;
  meta: string;
  frameTitle: string;
};

export default function LapReplay({ t }: { t: ReplayTranslations }) {
  return (
    <section id="replay" className="border-t border-white/10 bg-navy py-12 text-white sm:py-16">
      <div className="section-container grid items-start gap-8 lg:grid-cols-[30%_minmax(0,1fr)] lg:gap-12">
        <div className="grid gap-5 lg:sticky lg:top-28 lg:pt-12">
          <div>
            <p className="race-label">{t.eyebrow}</p>
            <h2 className="section-heading mt-4 text-white lg:text-[clamp(3.2rem,4.6vw,4.35rem)]">
              {t.title}
              <br />
              <em className="text-[#79a6ff]">{t.titleHighlight}</em>
            </h2>
          </div>
          <div>
            <p className="max-w-[48ch] text-base leading-relaxed text-[#d5dfec] sm:text-lg">{t.intro}</p>
            <p className="mt-4 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-[#9fb0c8]">{t.meta}</p>
          </div>
        </div>
        <LapReplayFrame title={t.frameTitle} />
      </div>
    </section>
  );
}
