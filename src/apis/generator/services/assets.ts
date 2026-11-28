import { get, post, uploadToSignedUrl } from '@/apis/apiConfig';
import { API_URLS } from '@/apis/url';
import type { Asset, UploadTarget } from '@/lib/types/apiTypes';

export const requestUploadUrl = (file: File) =>
  post<{ asset: Asset; upload: UploadTarget }>(API_URLS.uploadUrl, {
    mime_type: file.type,
    size_bytes: file.size,
    file_name: file.name.slice(0, 255),
  }).then((r) => r.data);

export const completeAsset = (assetId: string) =>
  post<Asset>(API_URLS.completeAsset(assetId)).then((r) => r.data);

export const createAssetFromUrl = (url: string) =>
  post<Asset>(API_URLS.assetFromUrl, { url }).then((r) => r.data);

/** Full upload flow: pre-signed URL -> direct PUT with progress -> server-side verification. */
export async function uploadAsset(
  file: File,
  onProgress: (fraction: number) => void,
  signal?: AbortSignal,
): Promise<Asset> {
  const { asset, upload } = await requestUploadUrl(file);
  await uploadToSignedUrl(upload, file, onProgress, signal);
  return completeAsset(asset.id);
}

export const fetchAsset = (assetId: string) =>
  get<Asset>(API_URLS.asset(assetId)).then((r) => r.data);
