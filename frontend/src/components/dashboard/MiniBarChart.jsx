function MiniBarChart({ title, subtitle, data = [], valuePrefix = '', barColor = 'bg-brand-600' }) {
  const maxVal = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-navy-900">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
      </div>

      <div className="mt-6 flex h-44 items-end gap-3 border-b border-slate-100 pb-2">
        {data.map((item) => {
          const heightPercent = Math.max(Math.round((item.value / maxVal) * 100), 8);
          return (
            <div key={item.label} className="group flex flex-1 flex-col items-center gap-2">
              <div className="relative flex h-36 w-full items-end justify-center">
                <span className="pointer-events-none absolute -top-6 rounded bg-navy-900 px-1.5 py-0.5 text-[10px] font-semibold text-white opacity-0 transition group-hover:opacity-100">
                  {valuePrefix}
                  {item.value.toLocaleString()}
                </span>
                <div
                  className={`w-full max-w-[34px] rounded-t-lg transition-all duration-300 group-hover:opacity-85 ${barColor}`}
                  style={{ height: `${heightPercent}%` }}
                />
              </div>
              <span className="text-[11px] font-medium text-slate-500">{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MiniBarChart;
