export type AdminQueryValue = string | number | null | undefined;

/** Build a base-path href from defined, non-empty query values. */
export function buildAdminHref(
  basePath: string,
  params: Record<string, AdminQueryValue> = {},
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    const text = String(value);
    if (text === "") continue;
    search.set(key, text);
  }
  const query = search.toString();
  return query ? `${basePath}?${query}` : basePath;
}
