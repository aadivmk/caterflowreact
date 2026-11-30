import { CustomersView } from "@/components/customers/customers-view";
import { PageHeader } from "@/components/layout/page-header";
import { usePageTitle } from "@/hooks/use-page-title";

export default function CustomersPage() {
  usePageTitle("Customers");
  return (
    <>
      <PageHeader
        title="Customers"
        description="Contact details, booking history and total spend for everyone you have catered for."
      />
      <CustomersView />
    </>
  );
}
