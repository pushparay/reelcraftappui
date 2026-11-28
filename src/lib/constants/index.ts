import type { FitMode, Platform, Tone } from '@/lib/types/apiTypes';

export const STAGES = [
  { key: 'queued', label: 'Queued' },
  { key: 'downloading', label: 'Downloading' },
  { key: 'analysing', label: 'Analysing' },
  { key: 'rendering', label: 'Rendering' },
  { key: 'uploading', label: 'Uploading' },
  { key: 'done', label: 'Done' },
] as const;

export const PLATFORM_META: Record<Platform, { label: string; accent: string }> = {
  instagram: {
    label: 'Instagram',
    accent: 'from-pink-500 via-fuchsia-500 to-amber-400',
  },
  tiktok: {
    label: 'TikTok',
    accent: 'from-cyan-400 to-rose-500',
  },
  youtube: { label: 'YouTube', accent: 'from-red-500 to-red-600' },
};

export const FIT_MODES: { value: FitMode; label: string; hint: string }[] = [
  { value: 'blur', label: 'Blur', hint: 'Whole image on a blurred background' },
  { value: 'crop', label: 'Crop', hint: 'Smart crop: fill the frame, keep the busiest area' },
  { value: 'pad', label: 'Pad', hint: 'Whole image on a solid colour' },
];

export const TONES: { value: Tone; label: string }[] = [
  { value: 'fun', label: 'Fun' },
  { value: 'professional', label: 'Professional' },
  { value: 'luxury', label: 'Luxury' },
];

export const UPLOAD_LIMITS = {
  image: { maxBytes: 15 * 1024 * 1024, types: ['image/jpeg', 'image/png', 'image/webp'] },
  video: { maxBytes: 200 * 1024 * 1024, types: ['video/mp4', 'video/quicktime', 'video/webm'] },
} as const;
