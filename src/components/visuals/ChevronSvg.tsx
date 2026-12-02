import type { Visual } from '../../types.ts';

type ChevronVisual = Extract<Visual, { type: 'chevron' }>;

export function ChevronSvg({ v, className }: { v: ChevronVisual; className?: string }) {
  const offsets = [26, 66, 106];

  return (
    <svg
      viewBox="0 0 160 100"
      role="img"
      aria-label="Kurvenwarntafel (Chevron)"
      className={className ? `w-full h-auto ${className}` : 'w-full h-auto'}
    >
      <rect
        x="2"
        y="2"
        width="156"
        height="96"
        rx="6"
        fill={v.bg}
        stroke="#52525b"
        strokeWidth="1.5"
        strokeOpacity="0.4"
      />
      {offsets.map((x) => (
        <polygon
          key={x}
          points={`${x},16 ${x + 16},16 ${x + 34},50 ${x + 16},84 ${x},84 ${x + 18},50`}
          fill={v.fg}
        />
      ))}
    </svg>
  );
}
