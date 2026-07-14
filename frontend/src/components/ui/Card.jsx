export default function Card({ className = '', children, ...props }) {
  return (
    <div
      className={`bg-white dark:bg-ink-soft rounded-2xl border border-ink/8 shadow-sm ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
