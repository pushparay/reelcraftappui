import axios, { AxiosError, type AxiosProgressEvent, type AxiosRequestConfig } from 'axios';

import { config } from '@/environment/config';
import type { ApiEnvelope, UploadTarget } from '@/lib/types/apiTypes';
import { getClientId } from '@/lib/utils/clientId';

/** Error with the API's stable error_code; `isNetwork` marks offline/timeouts (safe to retry). */
export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;
  isNetwork: boolean;
  retryAfter?: number;

  constructor(message: string, status = 0, code = 'NETWORK_ERROR', details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.isNetwork = status === 0;
  }

  get isRetryable() {
    return this.isNetwork || this.status >= 500 || this.status === 429;
  }
}

const client = axios.create({
  baseURL: config.apiBaseUrl,
  timeout: config.requestTimeoutMs,
  headers: { Accept: 'application/json' },
});

client.interceptors.request.use((req) => {
  const clientId = getClientId();
  if (clientId) req.headers.set('X-Client-Id', clientId);
  return req;
});

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (axios.isAxiosError(error)) {
    const err = error as AxiosError<ApiEnvelope<unknown>>;
    if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
      return new ApiError('The server took too long to respond.', 0, 'TIMEOUT');
    }
    if (!err.response) {
      return new ApiError("Can't reach the server. Check your connection.", 0, 'NETWORK_ERROR');
    }
    const body = err.response.data;
    const apiError = new ApiError(
      body?.response_message || `Request failed (${err.response.status})`,
      err.response.status,
      (body?.meta?.error_code as string) || 'HTTP_ERROR',
      body?.meta?.details,
    );
    const retryAfter = Number(err.response.headers?.['retry-after']);
    if (retryAfter) apiError.retryAfter = retryAfter;
    return apiError;
  }
  return new ApiError(error instanceof Error ? error.message : 'Unexpected error', 0, 'UNKNOWN');
}

export interface ApiResult<T> {
  data: T;
  message: string;
  meta: ApiEnvelope<T>['meta'];
}

export async function request<T>(options: AxiosRequestConfig): Promise<ApiResult<T>> {
  try {
    const res = await client.request<ApiEnvelope<T>>(options);
    return {
      data: res.data.response_data,
      message: res.data.response_message,
      meta: res.data.meta,
    };
  } catch (error) {
    throw toApiError(error);
  }
}

export const get = <T>(url: string, params?: Record<string, unknown>, opts?: AxiosRequestConfig) =>
  request<T>({ ...opts, method: 'GET', url, params });

export const post = <T>(url: string, data?: unknown, opts?: AxiosRequestConfig) =>
  request<T>({ ...opts, method: 'POST', url, data });

export const put = <T>(url: string, data?: unknown, opts?: AxiosRequestConfig) =>
  request<T>({ ...opts, method: 'PUT', url, data });

export const del = <T>(url: string, opts?: AxiosRequestConfig) =>
  request<T>({ ...opts, method: 'DELETE', url });

/**
 * Upload a file straight to storage with the pre-signed target from the API:
 * - POST (S3): multipart form, policy fields first and the file last; S3 enforces size and type.
 * - PUT (dev storage): the raw file with the given headers.
 * Uses a bare axios instance: no API base URL and no X-Client-Id header leak to storage.
 */
export async function uploadToSignedUrl(
  target: UploadTarget,
  file: Blob,
  onProgress?: (fraction: number) => void,
  signal?: AbortSignal,
): Promise<void> {
  const onUploadProgress = (e: AxiosProgressEvent) => {
    if (onProgress && e.total) onProgress(e.loaded / e.total);
  };
  try {
    if (target.method === 'POST') {
      const form = new FormData();
      Object.entries(target.fields ?? {}).forEach(([key, value]) => form.append(key, value));
      form.append('file', file);
      await axios.post(target.url, form, { signal, timeout: 0, onUploadProgress });
    } else {
      await axios.put(target.url, file, {
        headers: target.headers,
        signal,
        timeout: 0,
        onUploadProgress,
      });
    }
  } catch (error) {
    if (axios.isCancel(error)) throw new ApiError('Upload cancelled.', 0, 'UPLOAD_CANCELLED');
    const apiError = toApiError(error);
    if (apiError.status === 403) {
      throw new ApiError('The upload link expired. Please try again.', 403, 'UPLOAD_EXPIRED');
    }
    if (apiError.status === 400 || apiError.status === 413) {
      throw new ApiError(
        'Storage rejected the file (too large or wrong type).',
        apiError.status,
        'FILE_TOO_LARGE',
      );
    }
    throw apiError;
  }
}
