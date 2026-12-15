export type DebriefTranslations = {
  eyebrow: string;
  title: string;
  steps: { title: string; text: string }[];
};

export default function Debrief({ t }: { t: DebriefTranslations }) {
  return (
    <section id="method" className="bg-white py-14 text-navy md:py-20">
      <div className="section-container">
        <p className="section-eyebrow">{t.eyebrow}</p>
        <h2 className="section-heading mt-4">{t.title}</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3 md:gap-10">
          {t.steps.map((step, index) => (
            <li key={step.title} className="grid grid-cols-[auto_1fr] content-start items-baseline gap-x-4 gap-y-2 border-t border-slate-300 pt-4 md:gap-y-4 md:pt-5">
              <span className="font-display text-3xl font-extrabold italic text-brand">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="font-display text-2xl font-extrabold uppercase italic leading-none lg:text-3xl">
                {step.title}
              </h3>
              <p className="col-start-2 leading-relaxed md:col-span-2 text-slate-600">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
