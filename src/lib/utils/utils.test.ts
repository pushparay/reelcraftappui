import { getClientId } from '@/lib/utils/clientId';
import { validateFile } from '@/lib/utils/fileValidation';
import { formatCompatibility, inputKind } from '@/lib/utils/formatCompat';
import { fmt, job } from '@/test/fixtures';

describe('getClientId', () => {
  it('creates a UUID once and reuses it', () => {
    localStorage.clear();
    const a = getClientId();
    expect(a).toMatch(/^[0-9a-f-]{36}$/);
    expect(getClientId()).toBe(a);
  });

  it('replaces a tampered value', () => {
    localStorage.setItem('reelcraft.clientId', 'not-a-uuid');
    expect(getClientId()).not.toBe('not-a-uuid');
  });
});

describe('validateFile', () => {
  const file = (type: string, size: number) => new File([new Uint8Array(size)], 'f', { type });
  it('accepts supported types under the limit', () => {
    expect(validateFile(file('image/png', 10), 'image')).toBeNull();
  });
  it('rejects wrong types and empty files', () => {
    expect(validateFile(file('image/gif', 10), 'image')).toMatch(/JPEG, PNG or WebP/);
    expect(validateFile(file('video/mp4', 0), 'video')).toMatch(/empty/);
  });
});

describe('formatCompatibility', () => {
  it('uses a frame when a video goes into an image format', () => {
    expect(formatCompatibility(fmt({ output_type: 'image' }), { kind: 'video' })).toEqual({
      allowed: true,
      note: 'Uses a frame from your video',
    });
  });
});

describe('inputKind', () => {
  const asset = (kind: 'image' | 'video' | 'url', metadata: Record<string, unknown> = {}) => ({
    ...job().asset,
    kind,
    metadata,
  });
  it('treats a link to a video file as a video and an image file as an image', () => {
    expect(inputKind(asset('url', { link_kind: 'video' }))).toBe('video');
    expect(inputKind(asset('url', { link_kind: 'image' }))).toBe('image');
  });
  it('keeps product pages as urls and uploads as themselves', () => {
    expect(inputKind(asset('url', { link_kind: 'page' }))).toBe('url');
    expect(inputKind(asset('video'))).toBe('video');
  });
  it('prefers what the worker resolved after import', () => {
    expect(inputKind(asset('url', { link_kind: 'page', resolved_kind: 'image' }))).toBe('image');
  });
});
