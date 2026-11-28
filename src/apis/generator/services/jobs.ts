import { del, get, post } from '@/apis/apiConfig';
import { API_URLS } from '@/apis/url';
import type { CreateJobPayload, Job, JobListItem, Pagination, Tone } from '@/lib/types/apiTypes';

export const createJob = (payload: CreateJobPayload, idempotencyKey: string) =>
  post<Job>(API_URLS.jobs, payload, { headers: { 'Idempotency-Key': idempotencyKey } }).then(
    (r) => r.data,
  );

export const fetchJob = (id: string) => get<Job>(API_URLS.job(id)).then((r) => r.data);

export const fetchJobs = (page = 1, pageSize = 12) =>
  get<JobListItem[]>(API_URLS.jobs, { page, page_size: pageSize }).then((r) => ({
    items: r.data,
    pagination: r.meta.pagination as Pagination,
  }));

export const retryJob = (id: string) => post<Job>(API_URLS.retryJob(id)).then((r) => r.data);
export const cancelJob = (id: string) => post<Job>(API_URLS.cancelJob(id)).then((r) => r.data);
export const regenerateCopy = (id: string, tone?: Tone) =>
  post<Job>(API_URLS.regenerateCopy(id), tone ? { tone } : {}).then((r) => r.data);

export const deleteJob = (id: string) => del<{ id: string }>(API_URLS.job(id)).then((r) => r.data);
