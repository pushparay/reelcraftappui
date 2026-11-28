/** Friendly copy per API error_code. Falls back to the server's message. */
export const ERROR_COPY: Record<string, string> = {
  NETWORK_ERROR: "You're offline or the server can't be reached. We'll keep trying.",
  TIMEOUT: 'This took too long. Try a shorter or smaller file, then retry.',
  FILE_TOO_LARGE: 'That file is too large. Images up to 15MB, videos up to 200MB.',
  UNSUPPORTED_MEDIA: "That file type isn't supported. Use JPEG, PNG, WebP, MP4, MOV or WebM.",
  CORRUPT_MEDIA: "We couldn't read that file. It may be corrupt or use an unusual codec.",
  VIDEO_TOO_LONG: 'That video is too long for us to process.',
  VIDEO_TOO_SHORT: 'That video is too short (minimum 1 second).',
  IMAGE_TOO_SMALL: 'That image is too small. Use at least 200×200 pixels.',
  FORMAT_NOT_ALLOWED: "This format doesn't fit your input.",
  URL_BLOCKED: "That link can't be used. Use a public product page or image URL.",
  URL_FETCH_FAILED: "We couldn't load that page. Check the link or try again later.",
  URL_NO_MEDIA: 'No product image was found on that page. Try uploading the image instead.',
  RENDER_FAILED: "We couldn't render this file. Try a different one.",
  OUTPUT_VERIFICATION_FAILED: "The result didn't pass our quality checks. Please retry.",
  STORAGE_ERROR: 'Storage is temporarily unavailable. Please retry in a moment.',
  AI_PROVIDER_ERROR: 'The AI copywriter is busy. Please retry in a moment.',
  TOO_MANY_REQUESTS: "You're going a bit fast. Please wait a moment and try again.",
  TOO_MANY_ACTIVE_JOBS: 'You already have several jobs running. Wait for one to finish.',
  UPLOAD_EXPIRED: 'The upload link expired. Please try again.',
  UPLOAD_MISSING: "The upload didn't finish. Please try again.",
  UNKNOWN_ERROR: 'Something went wrong on our side. Please retry.',
};

export function friendlyError(code?: string, fallback?: string): string {
  return (code && ERROR_COPY[code]) || fallback || ERROR_COPY.UNKNOWN_ERROR;
}
