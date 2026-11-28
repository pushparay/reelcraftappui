import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { fetchJobs } from '@/apis/generator/services/jobs';

export const useJobHistory = (page: number, pageSize = 12) =>
  useQuery({
    queryKey: ['jobs', page, pageSize],
    queryFn: () => fetchJobs(page, pageSize),
    placeholderData: keepPreviousData,
    // Refresh while anything in view is still running.
    refetchInterval: (q) =>
      q.state.data?.items.some((j) => j.status === 'queued' || j.status === 'processing')
        ? 3_000
        : false,
  });
