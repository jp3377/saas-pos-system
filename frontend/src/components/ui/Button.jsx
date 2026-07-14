const VARIANTS = {
  primary: 'bg-accent text-white hover:bg-accent-strong shadow-sm shadow-accent/20',
  secondary: 'bg-paper-dim text-ink hover:bg-ink/10',
  outline: 'border border-ink/15 text-ink hover:bg-ink/5',
  danger: 'bg-danger text-white hover:bg-danger/90',
  ghost: 'text-ink/70 hover:bg-ink/5 hover:text-ink',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3.5 text-base',
};

export default function Button({ variant = 'primary', size = 'md', className = '', children, loading, ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? <span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin" /> : children}
    </button>
  );
}
