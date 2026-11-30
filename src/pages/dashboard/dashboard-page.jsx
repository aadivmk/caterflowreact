import { CalendarPlus } from "lucide-react";
import { Link } from "react-router-dom";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { usePageTitle } from "@/hooks/use-page-title";

export default function DashboardPage() {
  usePageTitle("Dashboard");
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Your bookings, customers and revenue at a glance."
        actions={
          <Button asChild>
            <Link to="/dashboard/bookings/new">
              <CalendarPlus /> New booking
            </Link>
          </Button>
        }
      />
      <DashboardView />
    </>
  );
}
