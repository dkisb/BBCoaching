import { IconType } from "react-icons";

export default function ServiceCard({
  Icon,
  name,
  description,
}: {
  Icon: IconType;
  name: string;
  description: string;
}) {
  return (
    <article className="border-t-2 border-brand bg-white p-6 sm:p-7 flex flex-col h-full" aria-label={name}>
      <span className="inline-flex">
        <Icon className="w-7 h-7 text-brand" aria-hidden="true" />
      </span>
      <h3 className="text-3xl mt-5 font-display font-extrabold italic uppercase text-navy">{name}</h3>
      <p className="mt-3 text-slate-600 leading-relaxed">{description}</p>
    </article>
  );
}
