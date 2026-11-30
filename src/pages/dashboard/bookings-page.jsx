import { CalendarPlus } from "lucide-react";
import { Link } from "react-router-dom";
import { BookingsView } from "@/components/bookings/bookings-view";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { usePageTitle } from "@/hooks/use-page-title";

export default function BookingsPage() {
  usePageTitle("Bookings");
  return (
    <>
      <PageHeader
        title="Booking Calendar"
        description="Every catering event by month, week or day. Select a date to see its bookings."
        actions={
          <Button asChild>
            <Link to="/dashboard/bookings/new">
              <CalendarPlus /> New booking
            </Link>
          </Button>
        }
      />
      <BookingsView />
    </>
  );
}
