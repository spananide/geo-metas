import type { MetaImage } from '../types.ts';

export function Photo({
  image,
  alt,
  className,
}: {
  image: MetaImage;
  alt: string;
  className?: string;
}) {
  return (
    <figure className={className}>
      <img
        src={image.src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`aspect-[4/3] w-full rounded-lg ${
          // drawings (traffic-sign SVGs) must not be cropped and need a light background
          /\.svg/i.test(image.src) ? 'bg-white object-contain p-4' : 'bg-zinc-100 object-cover dark:bg-zinc-900'
        }`}
      />
      <figcaption className="mt-1.5 flex items-center gap-1 text-[11px] leading-tight text-zinc-500 dark:text-zinc-400">
        <span className="min-w-0 truncate">{image.example ? 'Beispielfoto' : 'Foto'}: {image.credit}</span>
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
          Wikimedia Commons
        </a>
      </figcaption>
    </figure>
  );
}
