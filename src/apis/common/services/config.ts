import { get } from '@/apis/apiConfig';
import { API_URLS } from '@/apis/url';

/** Server feature flags (AI_COPY_ENABLED etc.). Contains no secrets. */
export interface AppConfig {
  features: {
    ai_copy: {
      enabled: boolean;
      provider: string | null;
      simulated: boolean;
      reason?: string | null;
    };
  };
}

export const fetchConfig = () => get<AppConfig>(API_URLS.config).then((r) => r.data);
