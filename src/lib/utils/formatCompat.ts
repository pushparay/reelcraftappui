import type { Asset, FormatSpec, InputKind } from '@/lib/types/apiTypes';

const KIND_LABEL: Record<InputKind, string> = {
  image: 'an image',
  video: 'a video',
  url: 'a product URL',
};

export interface Compatibility {
  allowed: boolean;
  reason?: string;
  note?: string;
}

/** Mirrors the API's format_compatibility() so users see why a format is disabled. */
export function formatCompatibility(
  format: FormatSpec,
  input: { kind: InputKind; durationS?: number | null },
): Compatibility {
  if (!format.allowed_input_kinds.includes(input.kind)) {
    const needed = format.allowed_input_kinds.map((k) => KIND_LABEL[k]).join(' or ');
    return { allowed: false, reason: `Needs ${needed}` };
  }
  if (input.kind === 'video' && format.output_type === 'image') {
    return { allowed: true, note: 'Uses a frame from your video' };
  }
  if (
    input.kind === 'video' &&
    format.max_duration_s &&
    input.durationS &&
    input.durationS > format.max_duration_s
  ) {
    return { allowed: true, note: `Will be trimmed to ${format.max_duration_s}s` };
  }
  return { allowed: true };
}

/**
 * What an asset counts as for format rules (mirrors the API's Asset.input_kind): a link to a video
 * file is a video, a link to an image file is an image, and a web page is a product URL.
 */
export function inputKind(asset: Asset): InputKind {
  if (asset.kind !== 'url') return asset.kind;
  const resolved = (asset.metadata.resolved_kind ?? asset.metadata.link_kind) as string | undefined;
  return resolved === 'image' || resolved === 'video' ? resolved : 'url';
}

export const assetInput = (asset: Asset) => ({
  kind: inputKind(asset),
  durationS: asset.duration_s,
});
