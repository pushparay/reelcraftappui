// Types mirroring the API's pydantic DTOs (serializers/v1/response).

export interface ApiEnvelope<T> {
  response_message: string;
  response_data: T;
  meta: Record<string, unknown> & { error_code?: string; pagination?: Pagination };
}

export interface Pagination {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
}

export type Platform = 'instagram' | 'tiktok' | 'youtube';
export type InputKind = 'image' | 'video' | 'url';
export type OutputType = 'image' | 'video' | 'both';
export type FitMode = 'crop' | 'pad' | 'blur';
export type Tone = 'fun' | 'professional' | 'luxury';
export type JobStatus = 'queued' | 'processing' | 'succeeded' | 'failed' | 'cancelled';

export interface SafeArea {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface FormatSpec {
  key: string;
  name: string;
  width: number;
  height: number;
  aspect_ratio: string;
  output_type: OutputType;
  allowed_input_kinds: InputKind[];
  max_duration_s: number | null;
  max_file_size_mb: number;
  safe_area: SafeArea;
  recommended: boolean;
}

export interface PlatformSpec {
  key: Platform;
  name: string;
  copy_rules: {
    caption_max_chars: number;
    hashtags_min: number;
    hashtags_max: number;
    title_max_chars: number;
  };
  formats: FormatSpec[];
}

export interface PlatformsConfig {
  version: number;
  platforms: PlatformSpec[];
}

export interface Asset {
  id: string;
  kind: InputKind;
  status: 'pending' | 'ready' | 'failed';
  source_url: string | null;
  mime_type: string;
  size_bytes: number | null;
  width: number | null;
  height: number | null;
  duration_s: number | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface UploadTarget {
  url: string;
  method: 'PUT' | 'POST';
  headers: Record<string, string>;
  fields?: Record<string, string>;
  expires_in: number;
}

export interface JobOptions {
  caption_overlay: boolean;
  fit_mode: FitMode;
  tone: Tone;
  overlay_text?: string | null;
  pad_color?: string;
}

export interface JobEvent {
  status: JobStatus;
  stage: string;
  message: string;
  created_at: string;
}

export interface JobCopy {
  hook: string;
  title: string;
  caption: string;
  hashtags: string[];
  alt_text: string;
  provider: string;
  simulated: boolean;
}

export interface Job {
  id: string;
  platform: Platform;
  format_key: string;
  format: FormatSpec | null;
  options: JobOptions;
  status: JobStatus;
  progress: number;
  stage: string;
  attempts: number;
  error_code: string;
  error_message: string;
  output_url: string | null;
  download_url: string | null;
  thumbnail_url: string | null;
  output_mime: string;
  output_meta: Record<string, unknown>;
  copy: JobCopy | null;
  asset: Asset;
  events: JobEvent[];
  expired: boolean;
  created_at: string;
  started_at: string | null;
  finished_at: string | null;
}

export interface JobListItem {
  id: string;
  platform: Platform;
  format_key: string;
  status: JobStatus;
  progress: number;
  stage: string;
  error_code: string;
  thumbnail_url: string | null;
  output_mime: string;
  asset_kind: InputKind;
  hook: string;
  expired: boolean;
  created_at: string;
  finished_at: string | null;
}

export interface CreateJobPayload {
  asset_id: string;
  platform: Platform;
  format_key: string;
  options: JobOptions;
}
