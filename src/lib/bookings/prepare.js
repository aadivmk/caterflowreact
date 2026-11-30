import { addDays, format } from "date-fns";
import { computePricing } from "../calculations/pricing.js";
import { bookingFormSchema } from "../validations/booking.js";
import { fieldErrorsFrom } from "../validations/common.js";

/**
 * Validates raw booking input and computes the money figures (total, balance,
 * payment status). Shared by the booking form (browser, local mode) and the
 * Express API (POST /api/bookings and /api/bookings/prepare) so every entry
 * point applies exactly the same rules.
 */
export function prepareBooking(raw, mode) {
  const parsed = bookingFormSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Some details need attention. Check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const values = parsed.data;

  // New events cannot be created in the past. One day of slack covers the
  // difference between the server's clock (UTC) and the user's time zone.
  if (mode === "create") {
    const earliest = format(addDays(new Date(), -1), "yyyy-MM-dd");
    if (values.eventDate < earliest) {
      return {
        ok: false,
        message: "The event date is in the past.",
        fieldErrors: { eventDate: "Event date cannot be in the past" },
      };
    }
  }

  const { totalPrice, remainingBalance, paymentStatus } = computePricing(values);
  return { ok: true, data: { ...values, totalPrice, remainingBalance, paymentStatus } };
}
