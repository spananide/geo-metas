export function ProgressBar({
  value,
  max,
  className,
  label,
}: {
  value: number;
  max: number;
  className?: string;
  label?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;

  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={label}
      className={`h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800${className ? ` ${className}` : ''}`}
    >
      <div
        className="h-full rounded-full bg-accent transition-all duration-150"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
