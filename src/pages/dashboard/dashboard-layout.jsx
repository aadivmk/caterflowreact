import { Outlet, useLocation } from "react-router-dom";
import { Suspense } from "react";
import { DataModeNotice } from "@/components/layout/data-mode-notice";
import { Logo } from "@/components/layout/logo";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { TopbarStatus } from "@/components/layout/topbar-status";
import { DataProvider } from "@/components/providers/data-provider";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { PageSkeleton } from "@/components/shared/states";
import DashboardError from "./dashboard-error";

/**
 * Layout shared by every /dashboard route: sidebar, top bar and the data
 * provider stay mounted while the page inside <Outlet /> changes. A page that
 * is still loading shows the skeleton, and one that crashes shows the error
 * state without taking the sidebar and top bar down with it.
 */
export default function DashboardLayout() {
  const { pathname } = useLocation();

  return (
    <DataProvider>
      <div className="flex min-h-dvh flex-1">
        <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r bg-card px-3 py-5 lg:flex">
          <div className="mb-7 px-2">
            <Logo href="/dashboard" />
          </div>
          <SidebarNav />
          <p className="mt-auto px-3 text-xs leading-relaxed text-muted-foreground">
            CaterFlow, an INT257 React project.
          </p>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b bg-background/90 px-4 backdrop-blur sm:px-6">
            <div className="flex items-center gap-3">
              <MobileNav />
              <div className="lg:hidden">
                <Logo href="/dashboard" />
              </div>
            </div>
            <TopbarStatus />
          </header>

          <DataModeNotice />

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <ErrorBoundary
              resetKey={pathname}
              fallback={({ error, retry }) => <DashboardError error={error} retry={retry} />}
            >
              <Suspense fallback={<PageSkeleton />}>
                <Outlet />
              </Suspense>
            </ErrorBoundary>
          </main>
        </div>
      </div>
    </DataProvider>
  );
}
