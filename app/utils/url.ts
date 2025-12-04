/**
 * Ensures a URL has the https:// protocol
 * Handles URLs starting with // or missing protocol entirely
 */
export function ensureProtocol(url: string): string {
  if (url.startsWith("//")) return `https:${url}`;
  if (!url.startsWith("http")) return `https://${url}`;
  return url;
}
