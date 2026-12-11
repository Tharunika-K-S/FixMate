function StatCard({ title, value, subtitle, icon: Icon, trend, accent = 'blue' }) {
  const iconBg =
    accent === 'orange'
      ? 'bg-accent-50 text-accent-600'
      : accent === 'emerald'
        ? 'bg-emerald-50 text-emerald-600'
        : accent === 'navy'
          ? 'bg-navy-900 text-white'
          : 'bg-brand-50 text-brand-600';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{title}</p>
          <p className="mt-2 font-display text-2xl font-extrabold text-navy-900">{value}</p>
        </div>
        {Icon && (
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {(subtitle || trend) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {trend && (
            <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">
              {trend}
            </span>
          )}
          {subtitle && <span className="text-slate-500">{subtitle}</span>}
        </div>
      )}
    </div>
  );
}

export default StatCard;
