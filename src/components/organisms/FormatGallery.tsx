import { Play } from 'lucide-react';
import { useState } from 'react';

import { PlatformIcon } from '@/components/atoms/PlatformIcon';
import { Skeleton } from '@/components/ui/skeleton';
import { PLATFORM_META } from '@/lib/constants';
import type { FormatSpec, Platform, PlatformSpec } from '@/lib/types/apiTypes';
import { cn } from '@/lib/utils/cn';
import { cssAspect } from '@/lib/utils/format';

type Filter = 'all' | Platform;

function FormatCard({
  platform,
  format,
  onPick,
}: {
  platform: Platform;
  format: FormatSpec;
  onPick: () => void;
}) {
  const video = format.output_type !== 'image';
  return (
    <button
      type="button"
      onClick={onPick}
      aria-label={`${PLATFORM_META[platform].label} ${format.name}`}
      className="group inline-flex cursor-pointer flex-col gap-2 text-left"
    >
      <span
        className={cn(
          'relative block h-56 self-start overflow-hidden rounded-lg bg-gradient-to-br transition-transform group-hover:scale-[1.02] sm:h-64',
          PLATFORM_META[platform].accent,
        )}
        style={{ aspectRatio: cssAspect(format.aspect_ratio) }}
      >
        <span className="bg-lime absolute top-2.5 left-2.5 rounded-md px-2 py-1 text-xs font-semibold text-black">
          {format.name}
        </span>
        <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-white/90">
          {format.aspect_ratio}
        </span>
        <span className="absolute bottom-2.5 left-2.5">
          <PlatformIcon platform={platform} className="size-7 bg-black/30 [&_svg]:size-4" />
        </span>
        {video && (
          <span className="absolute right-2.5 bottom-2.5 flex size-7 items-center justify-center rounded-full bg-black/40 text-white">
            <Play className="size-3.5" aria-hidden />
          </span>
        )}
      </span>
      <span className="w-0 min-w-full text-sm font-semibold">
        {PLATFORM_META[platform].label} {format.name}
        <span className="text-muted-foreground ml-1.5 font-normal">
          {format.width}×{format.height}
        </span>
      </span>
    </button>
  );
}

export function FormatGallery({
  platforms,
  loading,
  onPick,
}: {
  platforms?: PlatformSpec[];
  loading: boolean;
  onPick: (platform: Platform, formatKey: string) => void;
}) {
  const [filter, setFilter] = useState<Filter>('all');
  const tabs: { key: Filter; label: string }[] = [
    { key: 'all', label: 'Social' },
    ...(platforms ?? []).map((p) => ({ key: p.key, label: p.name })),
  ];
  const cards = (platforms ?? [])
    .filter((p) => filter === 'all' || p.key === filter)
    .flatMap((p) => p.formats.map((f) => ({ platform: p.key, format: f })));

  return (
    <section id="formats" aria-labelledby="formats-title" className="scroll-mt-6">
      <h2 id="formats-title" className="text-lg font-semibold">
        Create from a Social Media Format
      </h2>
      <p className="text-muted-foreground mt-1 text-sm">
        Pick a proven format. Add your content. AI does the rest
      </p>
      <div role="tablist" aria-label="Platform" className="mt-4 flex gap-1 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={filter === t.key}
            onClick={() => setFilter(t.key)}
            className={cn(
              'shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
              filter === t.key
                ? 'bg-muted text-foreground'
                : 'text-foreground/80 hover:bg-muted/60',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-4">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-64 w-44" />)
          : cards.map(({ platform, format }) => (
              <FormatCard
                key={`${platform}-${format.key}`}
                platform={platform}
                format={format}
                onPick={() => onPick(platform, format.key)}
              />
            ))}
      </div>
    </section>
  );
}
