import { useCallback, useRef, useState } from 'react';

import { ApiError, toApiError } from '@/apis/apiConfig';
import { createAssetFromUrl, uploadAsset } from '@/apis/generator/services/assets';
import type { Asset } from '@/lib/types/apiTypes';

type Phase = 'idle' | 'uploading' | 'verifying' | 'done' | 'error';

/** Upload state machine for the dropzone: progress, cancel, error. */
export function useUploadAsset() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<ApiError | null>(null);
  const controller = useRef<AbortController | null>(null);

  const upload = useCallback(async (file: File): Promise<Asset | null> => {
    controller.current?.abort();
    controller.current = new AbortController();
    setPhase('uploading');
    setProgress(0);
    setError(null);
    try {
      const asset = await uploadAsset(
        file,
        (f) => {
          setProgress(f);
          if (f >= 1) setPhase('verifying');
        },
        controller.current.signal,
      );
      setPhase('done');
      return asset;
    } catch (e) {
      const err = toApiError(e);
      if (err.code === 'UPLOAD_CANCELLED') {
        setPhase('idle');
        return null;
      }
      setError(err);
      setPhase('error');
      return null;
    }
  }, []);

  const importUrl = useCallback(async (url: string): Promise<Asset | null> => {
    setPhase('verifying');
    setError(null);
    try {
      const asset = await createAssetFromUrl(url);
      setPhase('done');
      return asset;
    } catch (e) {
      setError(toApiError(e));
      setPhase('error');
      return null;
    }
  }, []);

  const cancel = useCallback(() => controller.current?.abort(), []);
  const reset = useCallback(() => {
    controller.current?.abort();
    setPhase('idle');
    setProgress(0);
    setError(null);
  }, []);

  return { phase, progress, error, upload, importUrl, cancel, reset };
}
