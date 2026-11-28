/**
 * Environment config, selected at build time with FE_ENV (local | staging | production).
 * NEXT_PUBLIC_API_URL overrides the API base URL (e.g. Vercel preview deployments).
 */
export type FeEnv = 'local' | 'staging' | 'production';

interface EnvironmentConfig {
  env: FeEnv;
  apiBaseUrl: string;
  requestTimeoutMs: number;
  pollIntervalMs: number;
}

const configs: Record<FeEnv, EnvironmentConfig> = {
  local: {
    env: 'local',
    apiBaseUrl: 'http://localhost:8000/api/v1',
    requestTimeoutMs: 20_000,
    pollIntervalMs: 1_500,
  },
  staging: {
    env: 'staging',
    apiBaseUrl: 'https://api-staging.reelcraft.app/api/v1',
    requestTimeoutMs: 20_000,
    pollIntervalMs: 1_500,
  },
  production: {
    env: 'production',
    apiBaseUrl: 'https://api.reelcraft.app/api/v1',
    requestTimeoutMs: 20_000,
    pollIntervalMs: 1_500,
  },
};

const feEnv = (process.env.FE_ENV as FeEnv) || 'local';
const base = configs[feEnv] ?? configs.local;

export const config: EnvironmentConfig = {
  ...base,
  apiBaseUrl: (process.env.NEXT_PUBLIC_API_URL || base.apiBaseUrl).replace(/\/$/, ''),
};
