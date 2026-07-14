export function Badge({ tone = 'default', children, className = '' }) {
  const tones = {
    default: 'bg-ink/8 text-ink/70',
    accent: 'bg-accent-dim text-accent-strong',
    success: 'bg-success-dim text-success',
    danger: 'bg-danger-dim text-danger',
    signal: 'bg-signal-dim text-signal',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      {Icon && <div className="h-12 w-12 rounded-2xl bg-paper-dim flex items-center justify-center mb-4"><Icon className="h-6 w-6 text-ink/40" /></div>}
      <h3 className="font-display font-semibold text-ink mb-1">{title}</h3>
      {description && <p className="text-sm text-ink/50 max-w-sm mb-4">{description}</p>}
      {action}
    </div>
  );
}

export function Spinner({ className = '' }) {
  return <div className={`h-5 w-5 rounded-full border-2 border-accent border-t-transparent animate-spin ${className}`} />;
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center h-full min-h-[300px]">
      <Spinner className="h-8 w-8 border-[3px]" />
    </div>
  );
}
