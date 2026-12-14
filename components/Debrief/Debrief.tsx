export type DebriefTranslations = {
  eyebrow: string;
  title: string;
  steps: { title: string; text: string }[];
};

export default function Debrief({ t }: { t: DebriefTranslations }) {
  return (
    <section id="method" className="bg-white py-20 text-navy sm:py-28">
      <div className="section-container">
        <p className="section-eyebrow">{t.eyebrow}</p>
        <h2 className="section-heading mt-4">{t.title}</h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-12">
          {t.steps.map((step, index) => (
            <li key={step.title} className="border-t border-slate-300 pt-5">
              <span className="font-display text-3xl font-extrabold italic text-brand">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-2 font-display text-3xl font-extrabold uppercase italic leading-none lg:text-4xl">
                {step.title}
              </h3>
              <p className="mt-4 leading-relaxed text-slate-600">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
