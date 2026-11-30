import { apiUrl } from "@/lib/api-url";
import { prepareBooking } from "@/lib/bookings/prepare";
import { isMongoConfigured } from "@/lib/mongodb/config";

/**
 * The gate every booking passes before it is saved.
 *
 * The browser validates for quick feedback, but browser checks can be bypassed,
 * so the same Zod schema runs again and the money figures (total, balance,
 * payment status) are computed instead of trusted from the form. In MongoDB
 * mode this happens on the API server (POST /api/bookings/prepare). Local mode
 * has no server, so the identical shared rules run in the browser.
 * The caller then persists the returned draft through the Repository.
 */
export async function prepareBookingAction(raw, mode) {
  if (!isMongoConfigured) return prepareBooking(raw, mode);

  const response = await fetch(apiUrl("/api/bookings/prepare"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ values: raw, mode }),
  });
  const body = await response.json().catch(() => null);
  if (!body || typeof body.ok !== "boolean") {
    throw new Error(body?.error ?? `Request failed (${response.status})`);
  }
  return body;
}
