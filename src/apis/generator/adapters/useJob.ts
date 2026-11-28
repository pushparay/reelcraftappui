import { useQuery } from '@tanstack/react-query';

import { fetchJob } from '@/apis/generator/services/jobs';
import { config } from '@/environment/config';
import type { JobStatus } from '@/lib/types/apiTypes';

export const ACTIVE_STATUSES: JobStatus[] = ['queued', 'processing'];

export const isActive = (status?: JobStatus) => !!status && ACTIVE_STATUSES.includes(status);

/**
 * Poll interval for a job: every 1.5s while queued/processing, stop once terminal,
 * exponential backoff (capped at 30s) while requests are failing, and no polling in a hidden tab.
 */
export function jobPollInterval(
  status: JobStatus | undefined,
  failureCount: number,
  visible: boolean,
  base = config.pollIntervalMs,
): number | false {
  if (!visible) return false;
  if (failureCount > 0) return Math.min(30_000, base * 2 ** failureCount);
  if (status === undefined) return base;
  return isActive(status) ? base : false;
}

export const jobQueryKey = (id: string) => ['job', id] as const;

export function useJob(id: string | undefined) {
  return useQuery({
    queryKey: jobQueryKey(id ?? ''),
    queryFn: () => fetchJob(id as string),
    enabled: !!id,
    refetchInterval: (query) =>
      jobPollInterval(
        query.state.data?.status,
        query.state.fetchFailureCount,
        typeof document === 'undefined' || document.visibilityState === 'visible',
      ),
    refetchIntervalInBackground: false,
    retry: (count, error) =>
      count < 4 && (error as { isRetryable?: boolean }).isRetryable !== false,
    retryDelay: (attempt) => Math.min(30_000, 1_000 * 2 ** attempt),
  });
}
