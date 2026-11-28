import type { FormatSpec, Job, PlatformSpec } from '@/lib/types/apiTypes';

const safe = { top: 0.1, bottom: 0.2, left: 0.05, right: 0.1 };

export const fmt = (over: Partial<FormatSpec>): FormatSpec => ({
  key: 'x',
  name: 'X',
  width: 1080,
  height: 1920,
  aspect_ratio: '9:16',
  output_type: 'both',
  allowed_input_kinds: ['image', 'video', 'url'],
  max_duration_s: 90,
  max_file_size_mb: 100,
  safe_area: safe,
  recommended: false,
  ...over,
});

export const PLATFORMS: PlatformSpec[] = [
  {
    key: 'instagram',
    name: 'Instagram',
    copy_rules: { caption_max_chars: 2200, hashtags_min: 5, hashtags_max: 10, title_max_chars: 0 },
    formats: [
      fmt({
        key: 'feed_portrait',
        name: 'Feed post (portrait)',
        width: 1080,
        height: 1350,
        aspect_ratio: '4:5',
        recommended: true,
      }),
      fmt({ key: 'story_reel', name: 'Story / Reel' }),
    ],
  },
  {
    key: 'tiktok',
    name: 'TikTok',
    copy_rules: { caption_max_chars: 2200, hashtags_min: 3, hashtags_max: 5, title_max_chars: 0 },
    formats: [
      fmt({
        key: 'video',
        name: 'Video',
        output_type: 'video',
        allowed_input_kinds: ['video'],
        max_duration_s: 600,
        recommended: true,
      }),
      fmt({
        key: 'photo',
        name: 'Photo post',
        output_type: 'image',
        allowed_input_kinds: ['image', 'url', 'video'],
        max_duration_s: null,
      }),
    ],
  },
  {
    key: 'youtube',
    name: 'YouTube',
    copy_rules: { caption_max_chars: 5000, hashtags_min: 3, hashtags_max: 5, title_max_chars: 100 },
    formats: [
      fmt({
        key: 'shorts',
        name: 'Shorts',
        output_type: 'video',
        allowed_input_kinds: ['video'],
        max_duration_s: 180,
      }),
    ],
  },
];

export const job = (over: Partial<Job> = {}): Job => ({
  id: 'job-1',
  platform: 'instagram',
  format_key: 'feed_portrait',
  format: PLATFORMS[0].formats[0],
  options: { caption_overlay: true, fit_mode: 'blur', tone: 'fun' },
  status: 'queued',
  progress: 0,
  stage: 'queued',
  attempts: 0,
  error_code: '',
  error_message: '',
  output_url: null,
  download_url: null,
  thumbnail_url: null,
  output_mime: '',
  output_meta: {},
  copy: null,
  asset: {
    id: 'asset-1',
    kind: 'image',
    status: 'ready',
    source_url: null,
    mime_type: 'image/png',
    size_bytes: 10,
    width: 100,
    height: 100,
    duration_s: null,
    metadata: {},
    created_at: '',
  },
  events: [],
  expired: false,
  created_at: new Date().toISOString(),
  started_at: null,
  finished_at: null,
  ...over,
});
