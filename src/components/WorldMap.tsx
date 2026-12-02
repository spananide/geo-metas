import { useEffect, useMemo, useState } from 'react';
import { countries, countryById, loadWorld } from '../data/index.ts';

const DEFAULT_W = 1000;
const DEFAULT_H = 487;
const ASPECT = DEFAULT_W / DEFAULT_H;

function computeViewBox(focus?: string[]): {
  vx: number;
  vy: number;
  vw: number;
  vh: number;
} {
  if (!focus || focus.length === 0) {
    return { vx: 0, vy: 0, vw: DEFAULT_W, vh: DEFAULT_H };
  }

  const points: [number, number][] = [];
  for (const id of focus) {
    const c = countryById.get(id);
    if (c) points.push(c.pos);
  }

  if (points.length === 0) {
    return { vx: 0, vy: 0, vw: DEFAULT_W, vh: DEFAULT_H };
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const [x, y] of points) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  minX -= 40;
  maxX += 40;
  minY -= 40;
  maxY += 40;

  let bw = maxX - minX;
  let bh = maxY - minY;

  if (bw / bh > ASPECT) {
    const nextH = bw / ASPECT;
    minY -= (nextH - bh) / 2;
    bh = nextH;
  } else {
    const nextW = bh * ASPECT;
    minX -= (nextW - bw) / 2;
    bw = nextW;
  }

  return { vx: minX, vy: minY, vw: bw, vh: bh };
}

export function WorldMap({
  fill,
  onSelect,
  focus,
  title,
}: {
  fill: (id: string) => string;
  onSelect: (id: string) => void;
  focus?: string[];
  title: (id: string) => string;
}) {
  const [world, setWorld] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    let active = true;
    loadWorld().then((data) => {
      if (active) setWorld(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const { vx, vy, vw, vh } = useMemo(() => computeViewBox(focus), [focus]);
  const dotRadius = 3.5 * (vw / DEFAULT_W);

  const missingCountries = useMemo(() => {
    if (!world) return [];
    return countries.filter((c) => !(c.id in world));
  }, [world]);

  if (!world) {
    return (
      <div className="flex aspect-[1000/487] w-full items-center justify-center rounded-lg border border-zinc-200 text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        Karte wird geladen …
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <svg
        viewBox={`${vx.toFixed(2)} ${vy.toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}`}
        className="block h-auto w-full"
        role="img"
        aria-label="Weltkarte"
      >
        {Object.entries(world).map(([id, d]) => {
          const inApp = countryById.has(id);
          if (!inApp) {
            return (
              <path
                key={id}
                d={d}
                strokeWidth={0.4}
                vectorEffect="non-scaling-stroke"
                className="fill-zinc-100 stroke-white dark:fill-zinc-900 dark:stroke-zinc-950"
              />
            );
          }

          const label = title(id);
          return (
            <path
              key={id}
              d={d}
              fill={fill(id)}
              strokeWidth={0.4}
              vectorEffect="non-scaling-stroke"
              tabIndex={0}
              role="link"
              aria-label={label}
              onClick={() => onSelect(id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(id);
                }
              }}
              className="cursor-pointer stroke-white transition-opacity duration-150 hover:opacity-80 focus:outline-none focus-visible:opacity-75 dark:stroke-zinc-950"
            >
              <title>{label}</title>
            </path>
          );
        })}

        {missingCountries.map((c) => {
          const label = title(c.id);
          return (
            <circle
              key={c.id}
              cx={c.pos[0]}
              cy={c.pos[1]}
              r={dotRadius}
              fill={fill(c.id)}
              strokeWidth={0.4}
              vectorEffect="non-scaling-stroke"
              tabIndex={0}
              role="link"
              aria-label={label}
              onClick={() => onSelect(c.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(c.id);
                }
              }}
              className="cursor-pointer stroke-white transition-opacity duration-150 hover:opacity-80 focus:outline-none focus-visible:opacity-75 dark:stroke-zinc-950"
            >
              <title>{label}</title>
            </circle>
          );
        })}
      </svg>
    </div>
  );
}
