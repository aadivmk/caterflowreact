/**
 * Base URL of the API. Empty means same-origin /api routes (the Vite dev server
 * proxies them to the Express server, and in production Express serves both).
 * When the API is hosted on its own domain (for example Render), set
 * VITE_API_URL to that URL, with no trailing slash.
 */
export function apiUrl(path) {
  const base = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");
  return `${base}${path}`;
}
