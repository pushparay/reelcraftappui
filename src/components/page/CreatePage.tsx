import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import { useFeatures } from '@/apis/common/adapters/useFeatures';
import { useCreateJob } from '@/apis/generator/adapters/useJobMutations';
import { usePlatforms } from '@/apis/generator/adapters/usePlatforms';
import { fetchAsset } from '@/apis/generator/services/assets';
import type { FormatSelection } from '@/components/molecules/FormatSelect';
import { ErrorState } from '@/components/molecules/StateViews';
import { FormatGallery } from '@/components/organisms/FormatGallery';
import { PromptBox } from '@/components/organisms/PromptBox';
import { Skeleton } from '@/components/ui/skeleton';
import { PLATFORM_META } from '@/lib/constants';
import { friendlyError } from '@/lib/constants/errors';
import type { Asset, JobOptions, Platform, PlatformSpec } from '@/lib/types/apiTypes';
import { generateUuid } from '@/lib/utils/clientId';
import { assetInput, formatCompatibility } from '@/lib/utils/formatCompat';

const DEFAULT_OPTIONS: JobOptions = {
  caption_overlay: true,
  fit_mode: 'blur',
  tone: 'fun',
  overlay_text: null,
  pad_color: '#111111',
};

const PLATFORM_KEYS = Object.keys(PLATFORM_META) as Platform[];

/** Best format for an input when nothing (or nothing compatible) is selected. */
function defaultFormat(platforms: PlatformSpec[], asset: Asset): FormatSelection {
  const input = assetInput(asset);
  const preferred: [Platform, string][] =
    input.kind === 'video' ? [['tiktok', 'video']] : [['instagram', 'feed_portrait']];
  for (const [platform, formatKey] of preferred) {
    const f = platforms.find((p) => p.key === platform)?.formats.find((x) => x.key === formatKey);
    if (f && formatCompatibility(f, input).allowed) return { platform, formatKey };
  }
  for (const p of platforms) {
    const f = p.formats.find((x) => formatCompatibility(x, input).allowed);
    if (f) return { platform: p.key, formatKey: f.key };
  }
  return { platform: null, formatKey: null };
}

export function CreatePage() {
  const router = useRouter();
  const q = router.query;
  const reuseId = typeof q.asset === 'string' ? q.asset : undefined;
  const platforms = usePlatforms();
  const createJob = useCreateJob();
  const { aiCopyEnabled } = useFeatures();
  const topRef = useRef<HTMLDivElement>(null);

  const [asset, setAsset] = useState<Asset | null>(null);
  const [selection, setSelection] = useState<FormatSelection>({ platform: null, formatKey: null });
  const [options, setOptions] = useState<JobOptions>(DEFAULT_OPTIONS);
  const idempotencyKey = useRef<string>(generateUuid());

  // "Make another format" links here with ?asset=<id>.
  const reused = useQuery({
    queryKey: ['asset', reuseId],
    queryFn: () => fetchAsset(reuseId as string),
    enabled: !!reuseId,
  });
  useEffect(() => {
    if (reused.data) setAsset(reused.data);
  }, [reused.data]);

  // Deep links: /?platform=instagram&format=feed_portrait
  useEffect(() => {
    if (!router.isReady) return;
    const platform = PLATFORM_KEYS.find((p) => p === q.platform);
    if (platform && typeof q.format === 'string') setSelection({ platform, formatKey: q.format });
  }, [router.isReady, q.platform, q.format]);

  const allPlatforms = useMemo(() => platforms.data?.platforms ?? [], [platforms.data]);
  const format = allPlatforms
    .find((p) => p.key === selection.platform)
    ?.formats.find((f) => f.key === selection.formatKey);
  const compat = asset && format ? formatCompatibility(format, assetInput(asset)) : null;

  // When content arrives and the chosen format can't take it, switch to the best one that can.
  useEffect(() => {
    if (!asset || !allPlatforms.length) return;
    if (!format || !formatCompatibility(format, assetInput(asset)).allowed) {
      setSelection(defaultFormat(allPlatforms, asset));
    }
  }, [asset, allPlatforms, format]);

  // Any change to what would be submitted gets a fresh idempotency key.
  useEffect(() => {
    idempotencyKey.current = generateUuid();
  }, [asset?.id, selection.platform, selection.formatKey, options]);

  const onSelection = useCallback((v: FormatSelection) => setSelection(v), []);

  const submit = () => {
    if (!asset || !selection.platform || !selection.formatKey) return;
    createJob.mutate(
      {
        payload: {
          asset_id: asset.id,
          platform: selection.platform,
          format_key: selection.formatKey,
          options: { ...options, overlay_text: options.overlay_text?.trim() || null },
        },
        idempotencyKey: idempotencyKey.current,
      },
      {
        onSuccess: (job) => router.push(`/jobs/${job.id}`),
        onError: (error) => toast.error(friendlyError(error.code, error.message)),
      },
    );
  };

  const note = !format
    ? null
    : !asset
      ? `${PLATFORM_META[selection.platform as Platform].label} ${format.name} · ${format.width}×${format.height}. Now add an image, video or product link.`
      : compat?.note
        ? `${format.name}: ${compat.note.toLowerCase()}.`
        : null;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <div ref={topRef} className="mx-auto max-w-4xl pt-10 pb-12 text-center sm:pt-16">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-[40px] sm:leading-tight">
          Free AI Social Media Post Generator
        </h1>
        <p className="text-foreground/90 mt-3 text-sm sm:text-[15px]">
          Add an image, video or product link and get a post sized exactly for Instagram, TikTok or
          YouTube{aiCopyEnabled ? ', with an AI-written hook, caption and hashtags' : ''}.
        </p>
        <div className="mt-8 text-left">
          {platforms.isLoading || (reuseId && reused.isLoading) ? (
            <Skeleton className="h-44 rounded-2xl" />
          ) : platforms.isError ? (
            <ErrorState
              message={friendlyError(
                (platforms.error as { code?: string } | null)?.code,
                "Couldn't load formats.",
              )}
              onRetry={() => platforms.refetch()}
            />
          ) : (
            <PromptBox
              platforms={allPlatforms}
              asset={asset}
              onAssetChange={setAsset}
              selection={selection}
              onSelectionChange={onSelection}
              options={options}
              onOptionsChange={setOptions}
              canGenerate={!!(asset && compat?.allowed)}
              generating={createJob.isPending}
              onGenerate={submit}
              note={note}
              aiCopy={aiCopyEnabled}
            />
          )}
        </div>
      </div>

      <FormatGallery
        platforms={platforms.data?.platforms}
        loading={platforms.isLoading}
        onPick={(platform, formatKey) => {
          setSelection({ platform, formatKey });
          topRef.current?.scrollIntoView({ behavior: 'smooth' });
        }}
      />
    </div>
  );
}
