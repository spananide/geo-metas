import type { Visual as VisualData } from '../../types.ts';
import { BollardSvg } from './BollardSvg.tsx';
import { ChevronSvg } from './ChevronSvg.tsx';
import { MarkingSvg } from './MarkingSvg.tsx';
import { PlateSvg } from './PlateSvg.tsx';
import { SignSvg } from './SignSvg.tsx';

export function Visual({ v, className }: { v: VisualData; className?: string }) {
  switch (v.type) {
    case 'plate':
      return <PlateSvg v={v} className={className} />;
    case 'bollard':
      return <BollardSvg v={v} className={className} />;
    case 'marking':
      return <MarkingSvg v={v} className={className} />;
    case 'sign':
      return <SignSvg v={v} className={className} />;
    case 'chevron':
      return <ChevronSvg v={v} className={className} />;
  }
}
