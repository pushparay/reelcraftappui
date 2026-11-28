import { AspectFrame } from '@/components/atoms/AspectFrame';
import type { Job } from '@/lib/types/apiTypes';

export function AspectPreview({ job }: { job: Job }) {
  if (!job.output_url || !job.format) return null;
  const isVideo = job.output_mime.startsWith('video/');
  const alt = job.copy?.alt_text || `${job.format.name} preview`;
  return (
    <figure className="space-y-2">
      <AspectFrame ratio={job.format.aspect_ratio}>
        {isVideo ? (
          <video
            src={job.output_url}
            poster={job.thumbnail_url ?? undefined}
            controls
            playsInline
            loop
            className="h-full w-full object-contain"
            aria-label={alt}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={job.output_url} alt={alt} className="h-full w-full object-contain" />
        )}
      </AspectFrame>
      <figcaption className="text-muted-foreground text-center text-xs">
        {job.format.width}×{job.format.height} · {job.format.aspect_ratio}
        {typeof job.output_meta.duration_s === 'number' && ` · ${job.output_meta.duration_s}s`}
        {job.output_meta.trimmed ? ' · trimmed to fit' : ''}
      </figcaption>
    </figure>
  );
}
