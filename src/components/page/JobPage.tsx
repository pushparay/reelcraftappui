import { Download, Layers, Loader2, RefreshCw, RotateCcw, Trash2, Wand2, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/router';

import { isActive, useJob } from '@/apis/generator/adapters/useJob';
import {
  useCancelJob,
  useDeleteJob,
  useRegenerateCopy,
  useRetryJob,
} from '@/apis/generator/adapters/useJobMutations';
import { PlatformIcon } from '@/components/atoms/PlatformIcon';
import { StatusBadge } from '@/components/atoms/StatusBadge';
import { ConfirmButton } from '@/components/molecules/ConfirmButton';
import { CopyBlock } from '@/components/molecules/CopyBlock';
import { ErrorState } from '@/components/molecules/StateViews';
import { AspectPreview } from '@/components/organisms/AspectPreview';
import { JobTimeline } from '@/components/organisms/JobTimeline';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { PLATFORM_META } from '@/lib/constants';
import { friendlyError } from '@/lib/constants/errors';
import type { Job } from '@/lib/types/apiTypes';

function CopyCard({ job }: { job: Job }) {
  const regenerate = useRegenerateCopy();
  const copy = job.copy;
  if (!copy) return null;
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-2">
        <div>
          <CardTitle>Caption &amp; hashtags</CardTitle>
          <CardDescription>
            Written by {copy.provider}
            {copy.simulated && ' (no AI key configured)'}
          </CardDescription>
        </div>
        {copy.simulated && <Badge variant="secondary">Simulated</Badge>}
      </CardHeader>
      <CardContent className="space-y-4">
        {copy.title && <CopyBlock label="Title" text={copy.title} multiline={false} />}
        <CopyBlock label="Caption" text={copy.caption} />
        <CopyBlock label="Hashtags" text={copy.hashtags.join(' ')} multiline={false} />
        <CopyBlock
          label="Caption + hashtags"
          text={`${copy.caption}\n\n${copy.hashtags.join(' ')}`}
        />
        {copy.alt_text && <CopyBlock label="Alt text" text={copy.alt_text} multiline={false} />}
        <Button
          variant="outline"
          onClick={() => regenerate.mutate({ id: job.id })}
          disabled={regenerate.isPending}
          className="w-full"
        >
          {regenerate.isPending ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : (
            <Wand2 aria-hidden />
          )}
          Regenerate caption
        </Button>
        {copy.hook && (
          <p className="text-muted-foreground text-xs">
            The hook on the image (&ldquo;{job.options.overlay_text || copy.hook}&rdquo;) stays as
            rendered.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export function JobPage({ id }: { id: string | undefined }) {
  const { data: job, isLoading, isError, error, refetch, isFetching } = useJob(id);
  const retry = useRetryJob();
  const cancel = useCancelJob();
  const remove = useDeleteJob();
  const router = useRouter();

  if (isLoading || !id) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40" />
        <Skeleton className="h-96" />
      </div>
    );
  }
  if (isError || !job) {
    const code = (error as { code?: string } | null)?.code;
    return (
      <ErrorState
        message={
          code === 'NOT_FOUND'
            ? "This job doesn't exist or belongs to another browser."
            : friendlyError(code)
        }
        onRetry={code === 'NOT_FOUND' ? undefined : () => refetch()}
      />
    );
  }

  const active = isActive(job.status);
  const formatName = job.format?.name ?? job.format_key;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <PlatformIcon platform={job.platform} />
          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              {PLATFORM_META[job.platform].label} · {formatName}
            </h1>
            <div className="flex items-center gap-2">
              <StatusBadge status={job.status} />
              {isFetching && active && (
                <span className="text-muted-foreground text-xs">updating…</span>
              )}
            </div>
          </div>
        </div>
        {active ? (
          <Button
            variant="outline"
            onClick={() => cancel.mutate(job.id)}
            disabled={cancel.isPending}
          >
            <X aria-hidden /> Cancel
          </Button>
        ) : (
          <ConfirmButton
            variant="ghost"
            confirmLabel="Delete for good?"
            pending={remove.isPending}
            onConfirm={() => remove.mutate(job.id, { onSuccess: () => router.push('/history') })}
          >
            <Trash2 aria-hidden /> Delete
          </ConfirmButton>
        )}
      </div>

      <Card>
        <CardContent className="pt-5 sm:pt-6">
          <JobTimeline job={job} />
        </CardContent>
      </Card>

      {job.status === 'failed' && (
        <div
          role="alert"
          className="border-destructive/30 bg-destructive/5 space-y-3 rounded-xl border p-5"
        >
          <p className="font-semibold">We couldn&apos;t finish this one</p>
          <p className="text-sm">{friendlyError(job.error_code, job.error_message)}</p>
          {job.error_message && friendlyError(job.error_code) !== job.error_message && (
            <p className="text-muted-foreground text-xs">Details: {job.error_message}</p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => retry.mutate(job.id)} disabled={retry.isPending}>
              <RefreshCw aria-hidden /> Retry
            </Button>
            <Button variant="outline" asChild>
              <Link href="/">
                <RotateCcw aria-hidden /> Start over
              </Link>
            </Button>
          </div>
        </div>
      )}

      {job.status === 'cancelled' && (
        <div className="bg-muted rounded-xl p-5 text-sm">
          This job was cancelled.{' '}
          <Link
            href={`/?asset=${job.asset.id}`}
            className="text-primary font-medium underline-offset-4 hover:underline"
          >
            Start again with the same content
          </Link>
        </div>
      )}

      {job.status === 'succeeded' && (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="space-y-4">
            {job.expired ? (
              <div className="bg-muted rounded-xl p-6 text-center text-sm">
                This output was deleted after 7 days. Generate it again from the same content.
              </div>
            ) : (
              <AspectPreview job={job} />
            )}
            <div className="flex flex-wrap gap-2">
              {job.download_url && (
                <Button asChild>
                  <a href={job.download_url} download>
                    <Download aria-hidden /> Download
                  </a>
                </Button>
              )}
              <Button variant="outline" asChild>
                <Link href={`/?asset=${job.asset.id}`}>
                  <Layers aria-hidden /> Make another format
                </Link>
              </Button>
            </div>
            <p className="text-muted-foreground text-xs">
              Download links expire after 10 minutes; reload the page for a fresh one.
            </p>
          </div>
          <CopyCard job={job} />
        </div>
      )}
    </div>
  );
}
