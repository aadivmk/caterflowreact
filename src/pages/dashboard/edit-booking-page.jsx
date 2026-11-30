import { useParams } from "react-router-dom";
import { BookingFormLoader } from "@/components/bookings/booking-form-loader";
import { PageHeader } from "@/components/layout/page-header";
import { usePageTitle } from "@/hooks/use-page-title";
import { isUuid } from "@/lib/utils";
import DashboardNotFound from "./dashboard-not-found";

/** Nested dynamic route: /dashboard/bookings/:id/edit */
export default function EditBookingPage() {
  usePageTitle("Edit Booking");
  const { id } = useParams();
  if (!isUuid(id)) return <DashboardNotFound />;

  return (
    <>
      <PageHeader
        title="Edit Booking"
        description="Update the event, menu or payment details. Conflicts are checked again."
      />
      <BookingFormLoader id={id} />
    </>
  );
}
