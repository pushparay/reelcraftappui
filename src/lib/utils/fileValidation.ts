import { UPLOAD_LIMITS } from '@/lib/constants';

export type MediaKind = 'image' | 'video';

export function validateFile(file: File, kind: MediaKind): string | null {
  const limits = UPLOAD_LIMITS[kind];
  if (!(limits.types as readonly string[]).includes(file.type)) {
    return kind === 'image'
      ? 'Please choose a JPEG, PNG or WebP image.'
      : 'Please choose an MP4, MOV or WebM video.';
  }
  if (file.size > limits.maxBytes) {
    return `That file is ${(file.size / 1048576).toFixed(0)}MB. The limit is ${limits.maxBytes / 1048576}MB.`;
  }
  if (file.size === 0) return 'That file is empty.';
  return null;
}
