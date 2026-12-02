import type { LineStyle, Visual } from '../../types.ts';

type MarkingVisual = Extract<Visual, { type: 'marking' }>;

function RoadLine({ x, color, style }: { x: number; color: string; style: LineStyle }) {
  if (style === 'keine') return null;

  if (style === 'doppelt') {
    return (
      <>
        <line x1={x - 4} y1={10} x2={x - 4} y2={150} stroke={color} strokeWidth={3.5} />
        <line x1={x + 4} y1={10} x2={x + 4} y2={150} stroke={color} strokeWidth={3.5} />
      </>
    );
  }

  return (
    <line
      x1={x}
      y1={10}
      x2={x}
      y2={150}
      stroke={color}
      strokeWidth={5}
      strokeDasharray={style === 'gestrichelt' ? '18 14' : undefined}
    />
  );
}

export function MarkingSvg({ v, className }: { v: MarkingVisual; className?: string }) {
  return (
    <svg
      viewBox="0 0 300 160"
      role="img"
      aria-label={`Straßenmarkierung: Mittellinie ${v.center.style}, Randlinie ${v.edge.style}`}
      className={className ? `w-full h-auto ${className}` : 'w-full h-auto'}
    >
      <rect x="0" y="0" width="300" height="160" rx="8" fill="#3f3f46" />
      <RoadLine x={24} color={v.edge.color} style={v.edge.style} />
      <RoadLine x={150} color={v.center.color} style={v.center.style} />
      <RoadLine x={276} color={v.edge.color} style={v.edge.style} />
    </svg>
  );
}
