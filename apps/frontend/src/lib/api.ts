export function apiUrl(
  path: string,
  configuredBase = import.meta.env.VITE_API_BASE_URL ?? "/api/v1",
): string {
  const base = configuredBase.trim() || "/api/v1";
  const relative = base.startsWith("/") && !base.startsWith("//");
  const url = new URL(base, relative ? "http://retailcore.invalid" : undefined);

  if (
    (!relative && !/^https?:\/\//i.test(base)) ||
    (relative && url.origin !== "http://retailcore.invalid") ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error("Invalid API base URL");
  }

  const basePath = url.pathname.replace(/\/{2,}/g, "/").replace(/\/+$/, "");
  const pathname = `${basePath}/${path.replace(/^\/+/, "")}`;
  return relative ? pathname : `${url.origin}${pathname}`;
}

export async function fetchJson(
  path: string,
  signal?: AbortSignal,
): Promise<unknown> {
  const response = await fetch(apiUrl(path), {
    signal,
    cache: "no-store",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error("API request failed");
  const result: unknown = await response.json();
  return result;
}
