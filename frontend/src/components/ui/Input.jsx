export function Label({ children, className = '' }) {
  return <label className={`block text-xs font-semibold text-ink/60 mb-1.5 tracking-wide ${className}`}>{children}</label>;
}

export function Input({ className = '', ...props }) {
  return (
    <input
      className={`w-full px-3.5 py-2.5 rounded-xl border border-ink/12 bg-white dark:bg-ink-soft text-sm text-ink placeholder:text-ink/35 outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all ${className}`}
      {...props}
    />
  );
}

export function Select({ className = '', children, ...props }) {
  return (
    <select
      className={`w-full px-3.5 py-2.5 rounded-xl border border-ink/12 bg-white dark:bg-ink-soft text-sm text-ink outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({ className = '', ...props }) {
  return (
    <textarea
      className={`w-full px-3.5 py-2.5 rounded-xl border border-ink/12 bg-white dark:bg-ink-soft text-sm text-ink placeholder:text-ink/35 outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all resize-none ${className}`}
      {...props}
    />
  );
}
