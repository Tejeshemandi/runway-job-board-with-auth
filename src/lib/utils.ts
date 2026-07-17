const SAVED_KEY = "runway:saved-jobs";

export function getSavedJobIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(SAVED_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function toggleSavedJob(id: string): string[] {
  const current = getSavedJobIds();
  const next = current.includes(id)
    ? current.filter((j) => j !== id)
    : [...current, id];
  localStorage.setItem(SAVED_KEY, JSON.stringify(next));
  return next;
}

export function formatSalary(
  min: number | null,
  max: number | null,
  currency: string
): string {
  if (!min && !max) return "Not disclosed";
  const fmt = (n: number) =>
    currency === "INR"
      ? `₹${(n / 100000).toFixed(1)}L`
      : `${currency} ${n.toLocaleString()}`;
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  return fmt((min ?? max) as number);
}

export function daysAgo(dateStr: string): string {
  const diff = Math.floor(
    (Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diff <= 0) return "Today";
  if (diff === 1) return "1 day ago";
  return `${diff} days ago`;
}

export function daysUntil(dateStr: string | null): string | null {
  if (!dateStr) return null;
  const diff = Math.ceil(
    (new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  if (diff < 0) return "Closed";
  if (diff === 0) return "Closes today";
  if (diff === 1) return "Closes tomorrow";
  return `Closes in ${diff}d`;
}
