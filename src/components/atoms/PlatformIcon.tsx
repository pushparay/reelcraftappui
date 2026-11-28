import { Instagram, Music2, Youtube } from 'lucide-react';

import { PLATFORM_META } from '@/lib/constants';
import type { Platform } from '@/lib/types/apiTypes';
import { cn } from '@/lib/utils/cn';

const ICONS = { instagram: Instagram, tiktok: Music2, youtube: Youtube };

export function PlatformIcon({ platform, className }: { platform: Platform; className?: string }) {
  const Icon = ICONS[platform];
  return (
    <span
      className={cn(
        'inline-flex size-9 items-center justify-center rounded-lg bg-gradient-to-br text-white shadow-sm',
        PLATFORM_META[platform].accent,
        className,
      )}
      aria-hidden
    >
      <Icon className="size-5" />
    </span>
  );
}
