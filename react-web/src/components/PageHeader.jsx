const accents = {
  indigo: { icon:"bg-indigo-50 text-indigo-600", eyebrow:"text-indigo-600" },
  blue: { icon:"bg-sky-50 text-sky-600", eyebrow:"text-sky-600" },
  emerald: { icon:"bg-emerald-50 text-emerald-600", eyebrow:"text-emerald-600" },
  amber: { icon:"bg-amber-50 text-amber-600", eyebrow:"text-amber-600" },
  rose: { icon:"bg-rose-50 text-rose-600", eyebrow:"text-rose-600" },
  violet: { icon:"bg-violet-50 text-violet-600", eyebrow:"text-violet-600" },
};
export default function PageHeader({ icon: Icon, eyebrow, title, description, action, accent="indigo" }) {
  const colors = accents[accent] || accents.indigo;
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="flex items-start gap-4">
        {Icon ? (
          <div className={`hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl sm:flex ${colors.icon}`}>
            <Icon size={23}/>
          </div>
        ) : null}
        <div>
          {eyebrow ? <p className={`text-sm font-medium ${colors.eyebrow}`}>{eyebrow}</p> : null}
          <h1 className="page-title mt-1">{title}</h1>
          {description ? <p className="muted mt-1">{description}</p> : null}
        </div>
      </div>
      {action}
    </div>
  );
}
