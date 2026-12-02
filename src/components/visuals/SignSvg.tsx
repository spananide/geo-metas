import type { Visual } from '../../types.ts';

type SignVisual = Extract<Visual, { type: 'sign' }>;

function isLightHex(hex: string): boolean {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150;
}

export function SignSvg({ v, className }: { v: SignVisual; className?: string }) {
  const isRect = v.shape === 'rechteck';
  const viewBox = isRect ? '0 0 140 90' : '0 0 140 140';
  const textColor = isLightHex(v.bg) ? '#111111' : '#ffffff';
  const textY = v.shape === 'dreieck' ? 88 : isRect ? 46 : 71;

  let shapeEl = null;
  if (v.shape === 'dreieck') {
    shapeEl = (
      <polygon
        points="70,14 128,120 12,120"
        fill={v.bg}
        stroke={v.border}
        strokeWidth="10"
        strokeLinejoin="round"
      />
    );
  } else if (v.shape === 'kreis') {
    shapeEl = (
      <circle cx="70" cy="70" r="54" fill={v.bg} stroke={v.border} strokeWidth="10" />
    );
  } else if (v.shape === 'raute') {
    shapeEl = (
      <polygon
        points="70,12 128,70 70,128 12,70"
        fill={v.bg}
        stroke={v.border}
        strokeWidth="9"
        strokeLinejoin="round"
      />
    );
  } else if (v.shape === 'rechteck') {
    shapeEl = (
      <rect
        x="7"
        y="7"
        width="126"
        height="76"
        rx="6"
        fill={v.bg}
        stroke={v.border}
        strokeWidth="7"
      />
    );
  } else {
    shapeEl = (
      <polygon
        points="47,12 93,12 128,47 128,93 93,128 47,128 12,93 12,47"
        fill={v.bg}
        stroke={v.border}
        strokeWidth="8"
        strokeLinejoin="round"
      />
    );
  }

  return (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label={`Verkehrsschild (${v.shape})${v.label ? `: ${v.label}` : ''}`}
      className={className ? `w-full h-auto ${className}` : 'w-full h-auto'}
    >
      {shapeEl}
      {v.label && (
        <text
          x="70"
          y={textY}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={textColor}
          fontSize={v.label.length > 7 ? 18 : 22}
          fontWeight="700"
          fontFamily="Inter Variable, system-ui, sans-serif"
        >
          {v.label}
        </text>
      )}
    </svg>
  );
}
