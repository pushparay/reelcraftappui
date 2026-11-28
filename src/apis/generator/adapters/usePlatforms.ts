import { useQuery } from '@tanstack/react-query';

import { fetchPlatforms } from '@/apis/generator/services/platforms';

export const usePlatforms = () =>
  useQuery({ queryKey: ['platforms'], queryFn: fetchPlatforms, staleTime: 60 * 60 * 1000 });
