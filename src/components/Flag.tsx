export function Flag({ id, className }: { id: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`fi fi-${id.toLowerCase()} inline-block shrink-0 rounded-[3px] ring-1 ring-zinc-900/15 dark:ring-white/15${className ? ` ${className}` : ''}`}
    />
  );
}
