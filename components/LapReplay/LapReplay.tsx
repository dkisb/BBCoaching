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
    <section id="replay" className="border-t border-white/10 bg-navy py-20 text-white sm:py-28">
      <div className="section-container">
        <div className="mb-10 grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
          <div>
            <p className="race-label">{t.eyebrow}</p>
            <h2 className="section-heading mt-4 text-white">
              {t.title}
              <br />
              <em className="text-highlight">{t.titleHighlight}</em>
            </h2>
          </div>
          <div>
            <p className="max-w-[40ch] text-base leading-relaxed text-[#d5dfec] sm:text-lg">{t.intro}</p>
            <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[#9fb0c8]">{t.meta}</p>
          </div>
        </div>
        <LapReplayFrame title={t.frameTitle} />
      </div>
    </section>
  );
}
