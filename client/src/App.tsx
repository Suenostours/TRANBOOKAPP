import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import SearchResults from "./pages/SearchResults";
import BookingPage from "./pages/BookingPage";
import PaymentPage from "./pages/PaymentPage";
import BookingConfirmation from "./pages/BookingConfirmation";
import CustomerDashboard from "./pages/CustomerDashboard";
import BookingDetail from "./pages/BookingDetail";
import ReviewPage from "./pages/ReviewPage";
import CompanyRegister from "./pages/company/CompanyRegister";
import CompanyDashboard from "./pages/company/CompanyDashboard";
import CompanyVehicles from "./pages/company/CompanyVehicles";
import CompanyDrivers from "./pages/company/CompanyDrivers";
import CompanyRoutes from "./pages/company/CompanyRoutes";
import CompanyBookings from "./pages/company/CompanyBookings";
import CompanyWallet from "./pages/company/CompanyWallet";
import CompanyCalendar from "./pages/company/CompanyCalendar";
import DriverDashboard from "./pages/driver/DriverDashboard";
import DriverTrip from "./pages/driver/DriverTrip";
import DriverExpenses from "./pages/driver/DriverExpenses";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminDispatch from "./pages/admin/AdminDispatch";
import AdminCompanies from "./pages/admin/AdminCompanies";
import AdminDrivers from "./pages/admin/AdminDrivers";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminPayments from "./pages/admin/AdminPayments";
import AdminReviews from "./pages/admin/AdminReviews";
import AdminDisputes from "./pages/admin/AdminDisputes";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import About from "./pages/About";
import Contact from "./pages/Contact";
import FAQ from "./pages/FAQ";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import LoginPage from "./pages/LoginPage";
import DemoAccess from "./pages/DemoAccess";

function Router() {
  return (
    <Switch>
      {/* Public */}
      <Route path="/" component={Home} />
      <Route path="/search" component={SearchResults} />
      <Route path="/about" component={About} />
      <Route path="/contact" component={Contact} />
      <Route path="/faq" component={FAQ} />
      <Route path="/terms" component={Terms} />
      <Route path="/privacy" component={Privacy} />

      {/* Customer */}
      <Route path="/booking/:routeId/:vehicleId" component={BookingPage} />
      <Route path="/payment/:bookingId" component={PaymentPage} />
      <Route path="/confirmation/:bookingId" component={BookingConfirmation} />
      <Route path="/dashboard" component={CustomerDashboard} />
      <Route path="/booking-detail/:id" component={BookingDetail} />
      <Route path="/review/:bookingId" component={ReviewPage} />

      {/* Company */}
      <Route path="/company/register" component={CompanyRegister} />
      <Route path="/company" component={CompanyDashboard} />
      <Route path="/company/vehicles" component={CompanyVehicles} />
      <Route path="/company/drivers" component={CompanyDrivers} />
      <Route path="/company/routes" component={CompanyRoutes} />
      <Route path="/company/bookings" component={CompanyBookings} />
      <Route path="/company/wallet" component={CompanyWallet} />
      <Route path="/company/calendar" component={CompanyCalendar} />

      {/* Driver */}
      <Route path="/driver" component={DriverDashboard} />
      <Route path="/driver/trip/:bookingId" component={DriverTrip} />
      <Route path="/driver/expenses" component={DriverExpenses} />

      {/* Admin */}
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/bookings" component={AdminBookings} />
      <Route path="/admin/dispatch" component={AdminDispatch} />
      <Route path="/admin/companies" component={AdminCompanies} />
      <Route path="/admin/drivers" component={AdminDrivers} />
      <Route path="/admin/users" component={AdminUsers} />
      <Route path="/admin/payments" component={AdminPayments} />
      <Route path="/admin/reviews" component={AdminReviews} />
      <Route path="/admin/disputes" component={AdminDisputes} />
      <Route path="/admin/settings" component={AdminSettings} />
      <Route path="/admin/analytics" component={AdminAnalytics} />

      <Route path="/login" component={LoginPage} />
      <Route path="/demo" component={DemoAccess} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster richColors position="top-right" />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
