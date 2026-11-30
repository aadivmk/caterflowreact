import { CalculatorView } from "@/components/calculator/calculator-view";
import { PageHeader } from "@/components/layout/page-header";
import { usePageTitle } from "@/hooks/use-page-title";

export default function GuestCalculatorPage() {
  usePageTitle("Guest Calculator");
  return (
    <>
      <PageHeader
        title="Guest Calculator"
        description="Estimate servings, ingredients, water, staff and food budget from a guest count."
      />
      <CalculatorView />
    </>
  );
}
