export function colorName(hex: string): string {
  const clean = hex.trim().replace(/^#/, '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;

  if (!/^[0-9a-fA-F]{6}$/.test(full)) return hex;

  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;

  if (l > 0.9) return 'weiß';
  if (l < 0.15) return 'schwarz';

  const d = max - min;
  if (d === 0) return 'grau';

  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  if (s < 0.15) return 'grau';

  let h: number;
  if (max === r) {
    h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  } else if (max === g) {
    h = ((b - r) / d + 2) * 60;
  } else {
    h = ((r - g) / d + 4) * 60;
  }

  if (h < 15 || h >= 345) return 'rot';
  if (h < 40) return 'orange';
  if (h < 70) return 'gelb';
  if (h < 170) return 'grün';
  if (h < 260) return 'blau';
  if (h < 300) return 'lila';
  return 'rosa';
}
