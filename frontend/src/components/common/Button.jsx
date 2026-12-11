import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 focus:ring-brand-500 shadow-xs',
  navy: 'bg-navy-900 text-white hover:bg-navy-800 focus:ring-navy-700 shadow-xs',
  accent: 'bg-accent-500 text-white hover:bg-accent-600 focus:ring-accent-500 shadow-xs',
  secondary: 'bg-navy-900 text-white hover:bg-navy-800 focus:ring-navy-700 shadow-xs',
  outline:
    'border border-slate-300 bg-white text-navy-900 hover:border-slate-400 hover:bg-slate-50 focus:ring-brand-500',
  ghost: 'bg-transparent text-slate-700 hover:bg-slate-100 focus:ring-slate-300',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3 text-sm sm:text-base',
};

function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl font-semibold transition duration-200 focus:ring-2 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export default Button;
