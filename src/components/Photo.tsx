import { useEffect, useState, type CSSProperties } from 'react';
import type { MetaImage } from '../types.ts';

export function photoSource(image: MetaImage): string {
  return image.source === 'mapillary' ? 'Mapillary' : 'Wikimedia Commons';
}

function clueGeometry(clue: [number, number, number, number]) {
  const [x0, y0, x1, y1] = clue;
  const clueW = x1 - x0;
  const clueH = y1 - y0;
  const originX = ((x0 + x1) / 2) * 100;
  const originY = ((y0 + y1) / 2) * 100;
  const scale = Math.min(2.4, Math.max(1, 0.55 / Math.max(clueW, clueH)));

  const padX = clueW * 0.12;
  const padY = clueH * 0.12;
  let left = Math.max(0, x0 - padX);
  let right = Math.min(1, x1 + padX);
  let top = Math.max(0, y0 - padY);
  let bottom = Math.min(1, y1 + padY);
  if (right - left < 0.1) {
    const cx = (left + right) / 2;
    left = Math.max(0, Math.min(0.9, cx - 0.05));
    right = left + 0.1;
  }
  if (bottom - top < 0.1) {
    const cy = (top + bottom) / 2;
    top = Math.max(0, Math.min(0.9, cy - 0.05));
    bottom = top + 0.1;
  }

  return {
    scale,
    originX,
    originY,
    box: {
      left: `${left * 100}%`,
      top: `${top * 100}%`,
      width: `${(right - left) * 100}%`,
      height: `${(bottom - top) * 100}%`,
    },
  };
}

export function Photo({
  image,
  alt,
  className,
  clue = 'off',
  bleed = false,
}: {
  image: MetaImage;
  alt: string;
  className?: string;
  clue?: 'off' | 'mark' | 'zoom';
  bleed?: boolean;
}) {
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (clue !== 'zoom' || !image.clue || reducedMotion) return;
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setZoomed(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [clue, image.clue, reducedMotion]);

  const isSvg = /\.svg/i.test(image.src);
  const showClue = Boolean(image.clue && clue !== 'off');
  const geom = showClue && image.clue ? clueGeometry(image.clue) : null;
  const isZoomed = clue === 'zoom' && (zoomed || reducedMotion);

  const innerStyle: CSSProperties | undefined =
    geom && clue === 'zoom'
      ? {
          transform: isZoomed ? `scale(${geom.scale})` : 'scale(1)',
          transformOrigin: `${geom.originX}% ${geom.originY}%`,
        }
      : undefined;

  const markerStyle: CSSProperties | undefined = geom
    ? {
        ...geom.box,
        borderWidth: clue === 'zoom' ? `${3 / geom.scale}px` : undefined,
        boxShadow: '0 0 0 9999px rgb(0 0 0 / 0.45)',
      }
    : undefined;

  return (
    <figure className={className}>
      <div
        className={`relative aspect-[4/3] overflow-hidden ${
          bleed
            ? '-mx-4 w-[calc(100%+2rem)] rounded-none md:mx-0 md:w-full md:rounded-2xl'
            : 'w-full rounded-2xl'
        } ${isSvg ? 'bg-white' : 'bg-zinc-100 dark:bg-zinc-900'}`}
      >
        <div
          style={innerStyle}
          className={`relative h-full w-full ${
            geom && clue === 'zoom'
              ? 'transition-transform duration-600 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none'
              : ''
          }`}
        >
          <img
            src={image.src}
            alt={alt}
            loading="lazy"
            decoding="async"
            className={`h-full w-full ${
              // drawings (traffic-sign SVGs) must not be cropped and need a light background
              // Commons photos come in any shape (a whole number plate is 5:1): show them whole, never crop
              isSvg ? 'bg-white object-contain p-4' : image.source === 'mapillary' ? 'object-cover' : 'object-contain'
            }`}
          />
          {geom && markerStyle && (
            <div
              aria-hidden="true"
              style={markerStyle}
              className={`pointer-events-none absolute rounded-[14px] border-[3px] border-[#F5C400] ${
                clue === 'zoom'
                  ? `transition-opacity delay-250 duration-300 motion-reduce:transition-none ${
                      isZoomed ? 'opacity-100' : 'opacity-0'
                    }`
                  : 'opacity-100'
              }`}
            />
          )}
        </div>
      </div>
      <figcaption className="mt-1.5 flex items-center gap-1 text-[11px] leading-tight text-zinc-500 dark:text-zinc-400">
        <span className="min-w-0 truncate">Foto: {image.credit}</span>
        <span className="shrink-0" aria-hidden="true">
          ·
        </span>
        <span className="shrink-0">{image.license}</span>
        <span className="shrink-0" aria-hidden="true">
          ·
        </span>
        <a
          href={image.page}
          target="_blank"
          rel="noopener"
          className="shrink-0 underline underline-offset-2 transition-colors duration-150 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          {photoSource(image)}
        </a>
      </figcaption>
    </figure>
  );
}
