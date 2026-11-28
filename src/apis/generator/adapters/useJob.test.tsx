import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';

import { jobPollInterval, useJob } from '@/apis/generator/adapters/useJob';
import * as jobsService from '@/apis/generator/services/jobs';
import { job } from '@/test/fixtures';

describe('jobPollInterval', () => {
  it('polls every 1.5s while queued or processing', () => {
    expect(jobPollInterval('queued', 0, true, 1500)).toBe(1500);
    expect(jobPollInterval('processing', 0, true, 1500)).toBe(1500);
  });

  it('stops once the job is terminal', () => {
    for (const s of ['succeeded', 'failed', 'cancelled'] as const) {
      expect(jobPollInterval(s, 0, true, 1500)).toBe(false);
    }
  });

  it('backs off exponentially on errors, capped at 30s', () => {
    expect(jobPollInterval('processing', 1, true, 1500)).toBe(3000);
    expect(jobPollInterval('processing', 3, true, 1500)).toBe(12000);
    expect(jobPollInterval('processing', 10, true, 1500)).toBe(30000);
  });

  it('does not poll in a hidden tab', () => {
    expect(jobPollInterval('processing', 0, false, 1500)).toBe(false);
  });
});

describe('useJob', () => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      {children}
    </QueryClientProvider>
  );

  afterEach(() => vi.restoreAllMocks());

  it('keeps polling until the job succeeds, then stops', async () => {
    const responses = [
      job({ status: 'queued' }),
      job({ status: 'processing', stage: 'rendering', progress: 50 }),
      job({ status: 'succeeded', stage: 'done', progress: 100 }),
    ];
    const spy = vi
      .spyOn(jobsService, 'fetchJob')
      .mockImplementation(async () => responses.shift() ?? job({ status: 'succeeded' }));
    const { result } = renderHook(() => useJob('job-1'), { wrapper });
    await waitFor(() => expect(result.current.data?.status).toBe('succeeded'), { timeout: 6000 });
    const calls = spy.mock.calls.length;
    await new Promise((r) => setTimeout(r, 1800));
    expect(spy.mock.calls.length).toBe(calls);
  }, 10000);

  it('is disabled without an id', () => {
    const spy = vi.spyOn(jobsService, 'fetchJob');
    renderHook(() => useJob(undefined), { wrapper });
    expect(spy).not.toHaveBeenCalled();
  });
});
