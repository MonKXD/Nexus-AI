/**
 * Backend address for /api calls.
 *
 * Web (served by server.ts): empty string -> relative URLs, exactly like the original app.
 * Android / desktop apps: the hosted backend address is baked in at build time with
 * VITE_API_BASE_URL (e.g. https://nexus-api-xxxxx.a.run.app). It can also be overridden on a
 * device via localStorage key "nexus_api_base_override" (no UI yet).
 */
export function getApiBase(): string {
  try {
    const override = localStorage.getItem('nexus_api_base_override');
    if (override && override.trim()) return override.trim().replace(/\/+$/, '');
  } catch {
    // localStorage may be unavailable
  }
  const fromEnv = (import.meta as any).env?.VITE_API_BASE_URL;
  return fromEnv ? String(fromEnv).trim().replace(/\/+$/, '') : '';
}

export function apiUrl(path: string): string {
  return `${getApiBase()}${path}`;
}
