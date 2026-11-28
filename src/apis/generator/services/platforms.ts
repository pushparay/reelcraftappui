import { get } from '@/apis/apiConfig';
import { API_URLS } from '@/apis/url';
import type { PlatformsConfig } from '@/lib/types/apiTypes';

export const fetchPlatforms = () => get<PlatformsConfig>(API_URLS.platforms).then((r) => r.data);
