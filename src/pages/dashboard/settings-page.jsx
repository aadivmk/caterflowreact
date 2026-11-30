import { PageHeader } from "@/components/layout/page-header";
import { SettingsForm } from "@/components/settings/settings-form";
import { usePageTitle } from "@/hooks/use-page-title";

export default function SettingsPage() {
  usePageTitle("Settings");
  return (
    <>
      <PageHeader
        title="Settings"
        description="Business details, default pricing, capacity and the assumptions behind the guest calculator."
      />
      <SettingsForm />
    </>
  );
}
