import { PageHeader } from "@/components/layout/page-header";
import { MenuBuilderView } from "@/components/menu/menu-builder-view";
import { usePageTitle } from "@/hooks/use-page-title";

export default function MenuBuilderPage() {
  usePageTitle("Menu Builder");
  return (
    <>
      <PageHeader
        title="Menu Builder"
        description="Manage your food items and combine them into reusable catering packages."
      />
      <MenuBuilderView />
    </>
  );
}
