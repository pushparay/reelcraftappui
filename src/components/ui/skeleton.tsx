import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils/cn';

export const Skeleton = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('bg-muted animate-pulse rounded-lg', className)} aria-hidden {...props} />
);
