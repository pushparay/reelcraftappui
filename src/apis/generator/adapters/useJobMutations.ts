import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import type { ApiError } from '@/apis/apiConfig';
import {
  cancelJob,
  createJob,
  deleteJob,
  regenerateCopy,
  retryJob,
} from '@/apis/generator/services/jobs';
import { jobQueryKey } from '@/apis/generator/adapters/useJob';
import { friendlyError } from '@/lib/constants/errors';
import type { CreateJobPayload, Job, Tone } from '@/lib/types/apiTypes';

export function useCreateJob() {
  const qc = useQueryClient();
  return useMutation<Job, ApiError, { payload: CreateJobPayload; idempotencyKey: string }>({
    mutationFn: ({ payload, idempotencyKey }) => createJob(payload, idempotencyKey),
    // Network blips are safe to retry: the Idempotency-Key makes the POST idempotent.
    retry: (count, error) => count < 2 && error.isNetwork,
    onSuccess: (job) => {
      qc.setQueryData(jobQueryKey(job.id), job);
      qc.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
}

function useJobAction(fn: (id: string) => Promise<Job>, success: string) {
  const qc = useQueryClient();
  return useMutation<Job, ApiError, string>({
    mutationFn: fn,
    onSuccess: (job) => {
      qc.setQueryData(jobQueryKey(job.id), job);
      qc.invalidateQueries({ queryKey: ['jobs'] });
      toast.success(success);
    },
    onError: (error) => toast.error(friendlyError(error.code, error.message)),
  });
}

export const useRetryJob = () => useJobAction(retryJob, 'Job restarted');
export const useCancelJob = () => useJobAction(cancelJob, 'Job cancelled');

export function useRegenerateCopy() {
  const qc = useQueryClient();
  return useMutation<Job, ApiError, { id: string; tone?: Tone }>({
    mutationFn: ({ id, tone }) => regenerateCopy(id, tone),
    onSuccess: (job) => {
      qc.setQueryData(jobQueryKey(job.id), job);
      toast.success('Fresh caption ready');
    },
    onError: (error) => toast.error(friendlyError(error.code, error.message)),
  });
}

export function useDeleteJob() {
  const qc = useQueryClient();
  return useMutation<{ id: string }, ApiError, string>({
    mutationFn: deleteJob,
    onSuccess: ({ id }) => {
      qc.removeQueries({ queryKey: jobQueryKey(id) });
      qc.invalidateQueries({ queryKey: ['jobs'] });
      toast.success('Job deleted');
    },
    onError: (error) => toast.error(friendlyError(error.code, error.message)),
  });
}
