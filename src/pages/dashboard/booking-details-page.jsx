import { ChevronLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { BookingDetailsView } from "@/components/bookings/booking-details-view";
import { usePageTitle } from "@/hooks/use-page-title";
import { isUuid } from "@/lib/utils";
import DashboardNotFound from "./dashboard-not-found";

/** Dynamic route: /dashboard/bookings/:id */
export default function BookingDetailsPage() {
  usePageTitle("Booking Details");
  const { id } = useParams();
  // Booking ids are UUIDs. Anything else cannot exist, so show the 404 page.
  if (!isUuid(id)) return <DashboardNotFound />;

  return (
    <>
      <Link
        to="/dashboard/bookings"
        className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-4" /> All bookings
      </Link>
      <BookingDetailsView id={id} />
    </>
  );
}
