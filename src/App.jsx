import { lazy } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { ScrollToTop } from "@/components/layout/scroll-to-top";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Toaster } from "@/components/ui/sonner";
import DashboardLayout from "@/pages/dashboard/dashboard-layout";
import LandingPage from "@/pages/landing-page";
import LoginPage from "@/pages/login-page";
import NotFound from "@/pages/not-found";
import RootError from "@/pages/root-error";

// Dashboard pages load on demand, which keeps the first download small (the chart
// library only arrives with the dashboard) and shows the skeleton while they load.
const DashboardPage = lazy(() => import("@/pages/dashboard/dashboard-page"));
const BookingsPage = lazy(() => import("@/pages/dashboard/bookings-page"));
const NewBookingPage = lazy(() => import("@/pages/dashboard/new-booking-page"));
const BookingDetailsPage = lazy(() => import("@/pages/dashboard/booking-details-page"));
const EditBookingPage = lazy(() => import("@/pages/dashboard/edit-booking-page"));
const CustomersPage = lazy(() => import("@/pages/dashboard/customers-page"));
const GuestCalculatorPage = lazy(() => import("@/pages/dashboard/guest-calculator-page"));
const MenuBuilderPage = lazy(() => import("@/pages/dashboard/menu-builder-page"));
const ProfilePage = lazy(() => import("@/pages/dashboard/profile-page"));
const SettingsPage = lazy(() => import("@/pages/dashboard/settings-page"));

export default function App() {
  const { pathname } = useLocation();

  return (
    <>
      <ScrollToTop />
      <ErrorBoundary
        resetKey={pathname}
        fallback={({ error, retry }) => <RootError error={error} retry={retry} />}
      >
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="bookings" element={<BookingsPage />} />
            <Route path="bookings/new" element={<NewBookingPage />} />
            <Route path="bookings/:id" element={<BookingDetailsPage />} />
            <Route path="bookings/:id/edit" element={<EditBookingPage />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route path="guest-calculator" element={<GuestCalculatorPage />} />
            <Route path="menu-builder" element={<MenuBuilderPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </ErrorBoundary>
      <Toaster />
    </>
  );
}
