export function formatRelativeTime(value?: string): string {
  if (!value) return "Just now";
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) {
    return value;
  }
  const diffSeconds = Math.max(0, Math.floor((Date.now() - parsed) / 1000));
  if (diffSeconds < 45) return "Just now";
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  if (diffSeconds < 604800) return `${Math.floor(diffSeconds / 86400)}d ago`;
  return new Date(parsed).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function formatStoryExpiry(value?: string): string {
  if (!value) return "24h left";
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return value;
  const diffHours = Math.max(1, Math.ceil((parsed - Date.now()) / 3600000));
  return `${diffHours}h left`;
}

export function extractHashtagsFromText(text: string): string[] {
  const matches = text.match(/#([A-Za-z0-9_]+)/g) || [];
  return Array.from(new Set(matches.map((m) => m.slice(1))));
}
