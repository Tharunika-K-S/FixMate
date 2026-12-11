const BADGE_VARIANTS = {
  navy: 'bg-navy-900 text-white',
  blue: 'bg-brand-50 text-brand-700 border border-brand-100',
  orange: 'bg-accent-50 text-accent-600 border border-accent-100',
  success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border border-amber-200',
  danger: 'bg-rose-50 text-rose-700 border border-rose-200',
  neutral: 'bg-slate-100 text-slate-700 border border-slate-200',
};

export function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

const BOOKING_STATUS_MAP = {
  completed: { label: 'Completed', variant: 'success' },
  accepted: { label: 'Accepted', variant: 'blue' },
  confirmed: { label: 'Confirmed', variant: 'blue' },
  scheduled: { label: 'Scheduled', variant: 'blue' },
  in_progress: { label: 'In Progress', variant: 'orange' },
  pending: { label: 'Pending', variant: 'warning' },
  cancelled: { label: 'Cancelled', variant: 'danger' },
  approved: { label: 'Approved', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'danger' },
};

export function StatusBadge({ status }) {
  const key = String(status || 'pending').toLowerCase();
  const config = BOOKING_STATUS_MAP[key] || { label: status, variant: 'neutral' };
  return <Badge variant={config.variant}>{config.label}</Badge>;
}

export default Badge;
