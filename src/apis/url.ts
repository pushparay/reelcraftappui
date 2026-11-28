export const API_URLS = {
  config: '/common/config/',
  platforms: '/platforms/',
  uploadUrl: '/assets/upload_url/',
  completeAsset: (id: string) => `/assets/${id}/complete/`,
  assetFromUrl: '/assets/from_url/',
  asset: (id: string) => `/assets/${id}/`,
  jobs: '/jobs/',
  job: (id: string) => `/jobs/${id}/`,
  retryJob: (id: string) => `/jobs/${id}/retry/`,
  cancelJob: (id: string) => `/jobs/${id}/cancel/`,
  regenerateCopy: (id: string) => `/jobs/${id}/regenerate_copy/`,
} as const;
