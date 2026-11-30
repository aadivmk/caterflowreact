import { BookingFormLoader } from "@/components/bookings/booking-form-loader";
import { PageHeader } from "@/components/layout/page-header";
import { usePageTitle } from "@/hooks/use-page-title";

export default function NewBookingPage() {
  usePageTitle("New Booking");
  return (
    <>
      <PageHeader
        title="New Booking"
        description="Record the customer, event and menu. The price is calculated as you type."
      />
      <BookingFormLoader />
    </>
  );
}
