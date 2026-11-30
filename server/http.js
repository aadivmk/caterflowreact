/**
 * Reads a request body as JSON the way `request.json().catch(() => null)` did:
 * a missing or malformed body is reported instead of throwing.
 * Needs `express.text({ type: () => true })` to run first (see index.js).
 */
export function readJson(req) {
  if (typeof req.body !== "string" || req.body.length === 0) return { ok: false, value: null };
  try {
    return { ok: true, value: JSON.parse(req.body) };
  } catch {
    return { ok: false, value: null };
  }
}
