import { useId } from 'react';
import type { Visual } from '../../types.ts';

type BollardVisual = Extract<Visual, { type: 'bollard' }>;

export function BollardSvg({ v, className }: { v: BollardVisual; className?: string }) {
  const uid = useId();
  const shape = v.shape ?? 'eckig';
  const clipId = `${uid}-post`;

  let pathD: string;
  if (shape === 'rund') {
    pathD = 'M 28 204 L 28 46 A 12 12 0 0 1 52 46 L 52 204 Z';
  } else if (shape === 'flach') {
    pathD = 'M 33 204 L 33 38 Q 33 32 40 32 Q 47 32 47 38 L 47 204 Z';
  } else {
    pathD = 'M 28 204 L 28 46 L 52 32 L 52 204 Z';
  }

  const reflY = v.band ? 71 : v.cap ? 52 : 66;

  return (
    <svg
      viewBox="0 0 80 220"
      role="img"
      aria-label={`Leitpfosten (${shape})`}
      className={className ? `w-full h-auto ${className}` : 'w-full h-auto'}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={pathD} />
        </clipPath>
      </defs>

      <line
        x1="10"
        y1="204"
        x2="70"
        y2="204"
        stroke="#71717a"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      <g clipPath={`url(#${clipId})`}>
        <rect x="20" y="20" width="40" height="190" fill={v.body} />
        {v.cap && <rect x="20" y="20" width="40" height="54" fill={v.cap} />}
        {v.band && <rect x="20" y="62" width="40" height="32" fill={v.band} />}
      </g>

      <rect
        x="36"
        y={reflY}
        width="8"
        height="16"
        rx="1.5"
        fill={v.reflector}
        stroke="#52525b"
        strokeWidth="0.9"
      />

      <path d={pathD} fill="none" stroke="#52525b" strokeWidth="1.5" />
    </svg>
  );
}
