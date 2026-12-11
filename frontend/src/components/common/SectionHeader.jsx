function SectionHeader({ eyebrow, title, subtitle, action = null, align = 'left' }) {
  const isCentered = align === 'center';

  return (
    <div
      className={`flex flex-col gap-3 ${
        isCentered
          ? 'mx-auto max-w-2xl items-center text-center'
          : 'sm:flex-row sm:items-end sm:justify-between'
      }`}
    >
      <div className={isCentered ? 'text-center' : 'max-w-2xl'}>
        {eyebrow && (
          <span className="inline-flex items-center rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold tracking-wide text-accent-600 uppercase">
            {eyebrow}
          </span>
        )}
        <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
          {title}
        </h2>
        {subtitle && <p className="mt-2 text-sm text-slate-600 sm:text-base">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export default SectionHeader;
