import type { Visual as VisualData } from '../../types.ts';
import { BollardSvg } from './BollardSvg.tsx';
import { ChevronSvg } from './ChevronSvg.tsx';
import { MarkingSvg } from './MarkingSvg.tsx';
import { PlateSvg } from './PlateSvg.tsx';
import { SignSvg } from './SignSvg.tsx';

// share of the caller's box each type fills, so a sign doesn't render as large as a plate
const SCALE: Record<VisualData['type'], string> = { plate: '100%', bollard: '100%', marking: '75%', sign: '50%', chevron: '55%' };

export function Visual({ v, className }: { v: VisualData; className?: string }) {
  return (
    <div className="mx-auto" style={{ maxWidth: SCALE[v.type] }}>
      {v.type === 'plate' && <PlateSvg v={v} className={className} />}
      {v.type === 'bollard' && <BollardSvg v={v} className={className} />}
      {v.type === 'marking' && <MarkingSvg v={v} className={className} />}
      {v.type === 'sign' && <SignSvg v={v} className={className} />}
      {v.type === 'chevron' && <ChevronSvg v={v} className={className} />}
    </div>
  );
}
