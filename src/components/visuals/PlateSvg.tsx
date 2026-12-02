import { useId } from 'react';
import type { Visual } from '../../types.ts';

type PlateVisual = Extract<Visual, { type: 'plate' }>;

function isLightHex(hex: string): boolean {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150;
}

const EU_STARS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * 30 * Math.PI) / 180;
  return {
    dx: Math.cos(angle) * 11,
    dy: Math.sin(angle) * 11,
  };
});

function SinglePlate({
  offsetX,
  w,
  h,
  rx,
  bg,
  text,
  band,
  code,
  sample,
  top,
  topText,
  clipId,
}: {
  offsetX: number;
  w: number;
  h: number;
  rx: number;
  bg: string;
  text: string;
  band?: string;
  code?: string;
  sample: string;
  top?: string;
  topText?: string;
  clipId: string;
}) {
  const hasBand = Boolean(band);
  const bandW = hasBand ? (w > 400 ? 52 : 44) : 0;
  const topH = top ? Math.round((h - 4) * 0.24) : 0;
  const textAreaCenterX = offsetX + bandW + (w - bandW) / 2;
  const textAreaCenterY = top ? 2 + topH + (h - 4 - topH) / 2 + 1 : h / 2 + 2;
  const fontSize = top
    ? w > 400
      ? sample.length > 9
        ? 36
        : 44
      : sample.length > 7
        ? 32
        : 40
    : w > 400
      ? sample.length > 9
        ? 42
        : 52
      : sample.length > 7
        ? 34
        : 42;

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x={offsetX + 2} y={2} width={w - 4} height={h - 4} rx={rx} />
        </clipPath>
      </defs>

      <rect
        x={offsetX + 2}
        y={2}
        width={w - 4}
        height={h - 4}
        rx={rx}
        fill={bg}
      />

      {hasBand && band && (
        <g clipPath={`url(#${clipId})`}>
          <rect
            x={offsetX + 2}
            y={2}
            width={bandW}
            height={h - 4}
            fill={band === 'eu' ? '#003399' : band}
          />
          {band === 'eu' && (
            <g transform={`translate(${offsetX + 2 + bandW / 2}, ${h * 0.34})`}>
              {EU_STARS.map((s, idx) => (
                <circle key={idx} cx={s.dx} cy={s.dy} r={1.8} fill="#ffcc00" />
              ))}
            </g>
          )}
          {code && (
            <text
              x={offsetX + 2 + bandW / 2}
              y={band === 'eu' ? h * 0.8 : h * 0.58}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={band === 'eu' || !isLightHex(band) ? '#ffffff' : '#111111'}
              fontSize={w > 400 ? 22 : 18}
              fontWeight="700"
              fontFamily="Inter Variable, system-ui, sans-serif"
            >
              {code}
            </text>
          )}
        </g>
      )}

      {top && (
        <g clipPath={`url(#${clipId})`}>
          <rect
            x={offsetX + 2}
            y={2}
            width={w - 4}
            height={topH}
            fill={top}
          />
          {topText && (
            <text
              x={offsetX + w / 2}
              y={2 + topH / 2 + 1}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#ffffff"
              fontSize={w > 400 ? 15 : 16}
              fontWeight="700"
              letterSpacing="0.08em"
              fontFamily="Inter Variable, system-ui, sans-serif"
            >
              {topText.toUpperCase()}
            </text>
          )}
        </g>
      )}

      <text
        x={textAreaCenterX}
        y={textAreaCenterY}
        textAnchor="middle"
        dominantBaseline="middle"
        fill={text}
        fontSize={fontSize}
        fontWeight="700"
        letterSpacing="0.04em"
        fontFamily="Inter Variable, 'Arial Narrow', system-ui, sans-serif"
      >
        {sample}
      </text>

      <rect
        x={offsetX + 2}
        y={2}
        width={w - 4}
        height={h - 4}
        rx={rx}
        fill="none"
        stroke="#27272a"
        strokeWidth="2.5"
      />
    </g>
  );
}

export function PlateSvg({ v, className }: { v: PlateVisual; className?: string }) {
  const uid = useId();
  const shape = v.shape ?? 'lang';
  const w = shape === 'lang' ? 520 : 300;
  const h = shape === 'lang' ? 110 : 150;
  const rx = shape === 'us' ? 16 : 8;
  const sample = v.sample ?? 'AB 123';
  const gap = 24;
  const hasRear = Boolean(v.rearBg);
  const totalW = hasRear ? w * 2 + gap : w;
  const totalH = hasRear ? h + 28 : h;

  const ariaLabel = `Kennzeichen${v.code ? ` ${v.code}` : ''}: ${sample}${hasRear ? ' (vorn und hinten)' : ''}`;

  return (
    <svg
      viewBox={`0 0 ${totalW} ${totalH}`}
      role="img"
      aria-label={ariaLabel}
      className={className ? `w-full h-auto ${className}` : 'w-full h-auto'}
    >
      <SinglePlate
        offsetX={0}
        w={w}
        h={h}
        rx={rx}
        bg={v.bg}
        text={v.text}
        band={v.band}
        code={v.code}
        sample={sample}
        top={v.top}
        topText={v.topText}
        clipId={`${uid}-front`}
      />
      {hasRear && v.rearBg && (
        <>
          <SinglePlate
            offsetX={w + gap}
            w={w}
            h={h}
            rx={rx}
            bg={v.rearBg}
            text={v.text}
            band={v.band}
            code={v.code}
            sample={sample}
            top={v.top}
            topText={v.topText}
            clipId={`${uid}-rear`}
          />
          <text
            x={w / 2}
            y={h + 20}
            textAnchor="middle"
            fill="#71717a"
            fontSize={w > 400 ? 20 : 16}
            fontFamily="Inter Variable, system-ui, sans-serif"
          >
            vorn
          </text>
          <text
            x={w + gap + w / 2}
            y={h + 20}
            textAnchor="middle"
            fill="#71717a"
            fontSize={w > 400 ? 20 : 16}
            fontFamily="Inter Variable, system-ui, sans-serif"
          >
            hinten
          </text>
        </>
      )}
    </svg>
  );
}
