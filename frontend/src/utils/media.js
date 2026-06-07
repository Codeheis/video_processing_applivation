// MinIO public endpoint for processed videos
export const MINIO_PROCESSED = 'http://localhost:9000/processed-videos';

/**
 * The transcoder stores thumbnail_path as "processed-videos/{id}/thumbnail.jpg"
 * We only need the part after the bucket name for the URL.
 */
export function thumbUrl(thumbnail_path) {
  if (!thumbnail_path) return null;
  // Strip leading bucket name if present: "processed-videos/123/thumbnail.jpg" → "123/thumbnail.jpg"
  const stripped = thumbnail_path.replace(/^processed-videos\//, '');
  return `${MINIO_PROCESSED}/${stripped}`;
}
