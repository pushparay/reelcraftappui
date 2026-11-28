import { useQuery } from '@tanstack/react-query';

import { fetchConfig } from '@/apis/common/services/config';

/** Feature flags from the API. While loading (or if the call fails) AI features are treated as off. */
export function useFeatures() {
  const query = useQuery({ queryKey: ['config'], queryFn: fetchConfig, staleTime: 5 * 60 * 1000 });
  const aiCopy = query.data?.features.ai_copy;
  return {
    aiCopyEnabled: !!aiCopy?.enabled,
    aiCopySimulated: !!aiCopy?.simulated,
    loading: query.isLoading,
  };
}
