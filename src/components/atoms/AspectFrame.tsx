import type { ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';
import { cssAspect } from '@/lib/utils/format';

/** A box with the exact aspect ratio of the target format, capped by height so tall 9:16 fits on screen. */
export function AspectFrame({
  ratio,
  children,
  className,
  maxHeight = '70vh',
}: {
  ratio: string;
  children: ReactNode;
  className?: string;
  maxHeight?: string;
}) {
  return (
    <div
      className={cn(
        'relative mx-auto w-full overflow-hidden rounded-xl border bg-black shadow-lg',
        className,
      )}
      style={{
        aspectRatio: cssAspect(ratio),
        maxHeight,
        maxWidth: `calc(${maxHeight} * ${ratio.replace(':', '/')})`,
      }}
    >
      {children}
    </div>
  );
}
