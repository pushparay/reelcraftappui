import { Image as ImageIcon, Video } from 'lucide-react';
import Link from 'next/link';

import { PlatformIcon } from '@/components/atoms/PlatformIcon';
import { StatusBadge } from '@/components/atoms/StatusBadge';
import { Progress } from '@/components/ui/progress';
import type { JobListItem } from '@/lib/types/apiTypes';
import { formatRelative } from '@/lib/utils/format';

export function HistoryGrid({ items }: { items: JobListItem[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((job) => (
        <li key={job.id}>
          <Link
            href={`/jobs/${job.id}`}
            className="bg-card group block overflow-hidden rounded-xl border transition-shadow hover:shadow-md"
          >
            <div className="bg-muted relative flex aspect-square items-center justify-center overflow-hidden">
              {job.thumbnail_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={job.thumbnail_url}
                  alt=""
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                />
              ) : job.output_mime.startsWith('video') || job.asset_kind === 'video' ? (
                <Video className="text-muted-foreground size-8" aria-hidden />
              ) : (
                <ImageIcon className="text-muted-foreground size-8" aria-hidden />
              )}
              <span className="absolute top-2 left-2">
                <PlatformIcon platform={job.platform} className="size-7" />
              </span>
            </div>
            <div className="space-y-1.5 p-3">
              <div className="flex items-center justify-between gap-2">
                <StatusBadge status={job.status} />
                <span className="text-muted-foreground text-xs">
                  {formatRelative(job.created_at)}
                </span>
              </div>
              <p className="truncate text-sm font-medium">
                {job.hook || job.format_key.replace('_', ' ')}
              </p>
              <p className="text-muted-foreground text-xs capitalize">
                {job.platform} · {job.format_key.replace('_', ' ')}
                {job.expired && ' · expired'}
              </p>
              {(job.status === 'queued' || job.status === 'processing') && (
                <Progress value={job.progress} className="h-1" aria-label="Progress" />
              )}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
