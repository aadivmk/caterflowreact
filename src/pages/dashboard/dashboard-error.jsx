import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ErrorState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";

/**
 * Error fallback for the dashboard pages. The sidebar and top bar stay on
 * screen because they live in the layout above the boundary.
 */
export default function DashboardError({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorState
      title="This section stopped working"
      message="An unexpected error interrupted the page. Your saved data is not affected."
      action={
        <div className="flex flex-wrap justify-center gap-2">
          <Button onClick={() => retry()}>Try again</Button>
          <Button asChild variant="outline">
            <Link to="/dashboard">Back to dashboard</Link>
          </Button>
        </div>
      }
    />
  );
}
