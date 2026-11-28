import { ChevronDown, ImagePlus, Link2, Loader2, Sparkles, Video, X } from 'lucide-react';
import { useRef, useState, type DragEvent, type FormEvent } from 'react';
import { z } from 'zod';

import { useUploadAsset } from '@/apis/generator/adapters/useUploadAsset';
import {
  FormatSelect,
  type FormatSelection,
  type PickerInput,
} from '@/components/molecules/FormatSelect';
import { Progress } from '@/components/ui/progress';
import { FIT_MODES, TONES, UPLOAD_LIMITS } from '@/lib/constants';
import { friendlyError } from '@/lib/constants/errors';
import { useObjectUrl } from '@/lib/hooks/useObjectUrl';
import type { Asset, JobOptions, PlatformSpec, Tone } from '@/lib/types/apiTypes';
import { cn } from '@/lib/utils/cn';
import { validateFile, type MediaKind } from '@/lib/utils/fileValidation';
import { formatBytes, formatDuration } from '@/lib/utils/format';
import { assetInput, inputKind } from '@/lib/utils/formatCompat';

const LINK_LABELS: Record<string, string> = {
  video: 'Video link',
  image: 'Image link',
  url: 'Product page',
};

const urlSchema = z
  .string()
  .trim()
  .url('Enter a full link starting with https://')
  .max(2048, 'That link is too long')
  .refine((v) => /^https?:\/\//i.test(v), 'Only http and https links are supported');

export interface PromptBoxProps {
  platforms: PlatformSpec[];
  asset: Asset | null;
  onAssetChange: (asset: Asset | null) => void;
  selection: FormatSelection;
  onSelectionChange: (value: FormatSelection) => void;
  options: JobOptions;
  onOptionsChange: (value: JobOptions) => void;
  canGenerate: boolean;
  generating: boolean;
  onGenerate: () => void;
  note?: string | null;
  /** AI_COPY_ENABLED flag: when off there is no AI hook/caption, so the tone picker is hidden. */
  aiCopy: boolean;
}

function Tile({
  label,
  Icon,
  active,
  onClick,
}: {
  label: string;
  Icon: typeof ImagePlus;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'bg-muted hover:bg-muted/70 flex min-h-16 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold transition-colors lg:w-[92px] lg:flex-none',
        active && 'ring-primary ring-2',
      )}
    >
      <Icon className="size-4" aria-hidden />
      {label}
    </button>
  );
}

export function PromptBox(props: PromptBoxProps) {
  const {
    platforms,
    asset,
    onAssetChange,
    selection,
    onSelectionChange,
    options,
    onOptionsChange,
  } = props;
  const upload = useUploadAsset();
  const [file, setFile] = useState<File | null>(null);
  const [urlMode, setUrlMode] = useState(false);
  const [url, setUrl] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const imageInput = useRef<HTMLInputElement>(null);
  const videoInput = useRef<HTMLInputElement>(null);
  const preview = useObjectUrl(file);

  const busy = upload.phase === 'uploading' || upload.phase === 'verifying';
  const error =
    localError || (upload.error ? friendlyError(upload.error.code, upload.error.message) : null);
  const input: PickerInput = asset ? assetInput(asset) : null;
  const linkKind = asset?.kind === 'url' ? inputKind(asset) : null;
  const set = <K extends keyof JobOptions>(key: K, v: JobOptions[K]) =>
    onOptionsChange({ ...options, [key]: v });

  const clear = () => {
    upload.reset();
    setFile(null);
    setUrl('');
    setLocalError(null);
    onAssetChange(null);
  };

  const pick = async (f: File | undefined, kind?: MediaKind) => {
    if (!f) return;
    const k: MediaKind = kind ?? (f.type.startsWith('video/') ? 'video' : 'image');
    const problem = validateFile(f, k);
    setLocalError(problem);
    if (problem) return;
    setUrlMode(false);
    setFile(f);
    onAssetChange(null);
    onAssetChange(await upload.upload(f));
  };

  const submitUrl = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = urlSchema.safeParse(url);
    if (!parsed.success) return setLocalError(parsed.error.issues[0].message);
    setLocalError(null);
    setFile(null);
    onAssetChange(await upload.importUrl(parsed.data));
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (!busy) pick(e.dataTransfer.files?.[0]);
  };

  const attachmentLabel = asset
    ? linkKind
      ? LINK_LABELS[linkKind]
      : `${asset.width}×${asset.height}${asset.duration_s ? ` · ${formatDuration(asset.duration_s)}` : ''}`
    : null;

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'bg-card flex flex-col gap-3 rounded-2xl p-3 transition-shadow lg:flex-row',
          dragging && 'ring-primary ring-2',
        )}
      >
        {/* "Add …" tiles */}
        <div className="flex gap-2 lg:flex-col">
          <Tile
            label="Add Product"
            Icon={Link2}
            active={urlMode}
            onClick={() => setUrlMode((v) => !v)}
          />
          <Tile label="Add Image" Icon={ImagePlus} onClick={() => imageInput.current?.click()} />
          <Tile label="Add Video" Icon={Video} onClick={() => videoInput.current?.click()} />
          {(['image', 'video'] as const).map((kind) => (
            <input
              key={kind}
              ref={kind === 'image' ? imageInput : videoInput}
              type="file"
              className="sr-only"
              tabIndex={-1}
              aria-label={kind === 'image' ? 'Upload image' : 'Upload video'}
              accept={UPLOAD_LIMITS[kind].types.join(',')}
              onChange={(e) => {
                pick(e.target.files?.[0], kind);
                e.target.value = '';
              }}
            />
          ))}
        </div>

        {/* Main panel */}
        <div className="bg-panel flex min-w-0 flex-1 flex-col rounded-xl border">
          {(file || asset || busy) && (
            <div className="flex items-center gap-3 border-b p-3">
              <div className="bg-muted flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md">
                {preview && file?.type.startsWith('image/') ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt="" className="size-full object-cover" />
                ) : file || linkKind === 'video' ? (
                  <Video className="size-5" aria-hidden />
                ) : (
                  <Link2 className="size-5" aria-hidden />
                )}
              </div>
              <div className="min-w-0 flex-1 text-sm">
                <p className="truncate font-medium">{file?.name ?? asset?.source_url ?? url}</p>
                <p className="text-muted-foreground text-xs" aria-live="polite">
                  {upload.phase === 'uploading' &&
                    `Uploading ${Math.round(upload.progress * 100)}%`}
                  {upload.phase === 'verifying' && (file ? 'Verifying file…' : 'Checking link…')}
                  {upload.phase !== 'uploading' &&
                    upload.phase !== 'verifying' &&
                    asset &&
                    `${file ? `${formatBytes(file.size)} · ` : ''}${attachmentLabel} · ready`}
                </p>
                {upload.phase === 'uploading' && (
                  <Progress
                    value={upload.progress * 100}
                    className="mt-1.5 h-1"
                    aria-label="Upload progress"
                  />
                )}
              </div>
              {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
              <button
                type="button"
                onClick={busy ? upload.cancel : clear}
                aria-label={busy ? 'Cancel upload' : 'Remove'}
                className="hover:bg-muted cursor-pointer rounded-md p-1.5"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          )}

          {urlMode && !asset && (
            <form onSubmit={submitUrl} className="flex flex-wrap gap-2 border-b p-3" noValidate>
              <label htmlFor="product-url" className="sr-only">
                Product page, image or video file URL
              </label>
              <input
                id="product-url"
                type="url"
                inputMode="url"
                autoFocus
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste a product page, image or video file URL"
                aria-describedby="product-url-help"
                className="bg-background placeholder:text-muted-foreground h-9 min-w-0 flex-1 rounded-lg border px-3 text-sm"
              />
              <button
                type="submit"
                disabled={!url || busy}
                className="bg-muted hover:bg-muted/70 h-9 cursor-pointer rounded-lg px-3 text-sm font-medium disabled:opacity-50"
              >
                Add link
              </button>
              <p id="product-url-help" className="text-muted-foreground w-full text-xs">
                YouTube, TikTok and Instagram videos can&apos;t be imported. Download your clip and
                use Add Video.
              </p>
            </form>
          )}

          <label htmlFor="hook-text" className="sr-only">
            Hook text
          </label>
          <textarea
            id="hook-text"
            rows={3}
            maxLength={120}
            disabled={!options.caption_overlay}
            value={options.overlay_text ?? ''}
            onChange={(e) => set('overlay_text', e.target.value || null)}
            placeholder={
              !options.caption_overlay
                ? 'Text on the post is off'
                : !(asset || file)
                  ? 'Add an image, video or product link, then generate your social media post'
                  : props.aiCopy
                    ? 'Write the hook text for your post, or leave empty and AI writes it'
                    : 'Optional: text to place on your post'
            }
            className="placeholder:text-muted-foreground min-h-20 w-full flex-1 resize-none bg-transparent p-3 text-sm outline-none disabled:opacity-60"
          />

          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-1.5 p-2">
            <FormatSelect
              platforms={platforms}
              input={input}
              value={selection}
              onChange={onSelectionChange}
            />

            <div role="radiogroup" aria-label="Fit" className="bg-muted/60 flex rounded-lg p-0.5">
              {FIT_MODES.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  role="radio"
                  aria-checked={options.fit_mode === m.value}
                  title={m.hint}
                  onClick={() => set('fit_mode', m.value)}
                  className={cn(
                    'cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold',
                    options.fit_mode === m.value
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {props.aiCopy && (
              <div className="relative inline-flex items-center">
                <select
                  aria-label="Tone"
                  value={options.tone}
                  onChange={(e) => set('tone', e.target.value as Tone)}
                  className="hover:bg-muted h-8 cursor-pointer appearance-none rounded-lg bg-transparent py-1 pr-7 pl-2 text-sm font-medium"
                >
                  {TONES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 size-4" aria-hidden />
              </div>
            )}

            <label className="hover:bg-muted flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={options.caption_overlay}
                onChange={(e) => set('caption_overlay', e.target.checked)}
                className="accent-primary size-3.5"
              />
              {props.aiCopy ? 'Hook' : 'Text'}
            </label>

            {options.fit_mode === 'pad' && (
              <label className="flex h-8 items-center gap-1.5 px-1 text-sm font-medium">
                <span className="sr-only">Pad colour</span>
                <input
                  type="color"
                  value={options.pad_color ?? '#111111'}
                  onChange={(e) => set('pad_color', e.target.value)}
                  className="size-6 cursor-pointer rounded border-0 bg-transparent"
                />
              </label>
            )}

            <button
              type="button"
              onClick={props.onGenerate}
              disabled={!props.canGenerate || props.generating}
              className="bg-primary text-primary-foreground hover:bg-primary/90 ml-auto flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40"
            >
              {props.generating ? 'Starting…' : 'Generate'}
              {props.generating ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <Sparkles className="size-4" aria-hidden />
              )}
            </button>
          </div>
        </div>
      </div>
      {(error || props.note) && (
        <p
          role={error ? 'alert' : undefined}
          className={cn('mt-3 text-sm', error ? 'text-destructive' : 'text-muted-foreground')}
        >
          {error || props.note}
        </p>
      )}
    </div>
  );
}
