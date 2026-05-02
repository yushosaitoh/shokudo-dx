/**
 * 食堂DX - App Router
 * Design: Corporate Brutalism × Japanese Precision
 * Routes: / | /auth/login | /auth/signup | /dashboard/* 
 */

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, Redirect } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider, useAuth } from "./contexts/AuthContext";

// Pages
import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import Overview from "./pages/dashboard/Overview";
import Invoices from "./pages/dashboard/Invoices";
import Settings from "./pages/dashboard/Settings";
import Billing from "./pages/dashboard/Billing";
import Reports from "./pages/dashboard/Reports";
import BankTransfer from "./pages/dashboard/BankTransfer";
import Plans from "./pages/dashboard/Plans";
import Checkout from "./pages/dashboard/Checkout";
import BankTransferPayment from './pages/dashboard/BankTransferPayment';
import BankTransferCheckout from './pages/dashboard/BankTransferCheckout';

// Layout
import { DashboardLayout } from "./components/DashboardLayout";

// Protected Route wrapper
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#1e3a8a] border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-gray-500">読み込み中...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/auth/login" />;
  }

  return (
    <DashboardLayout>
      <Component />
    </DashboardLayout>
  );
}
function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      {/* Public */}
      <Route path="/" component={Home} />
      <Route path="/auth/login" component={Login} />
      <Route path="/auth/signup" component={Signup} />

      {/* Protected Dashboard */}
      <Route path="/dashboard">
        {() => <ProtectedRoute component={Overview} />}
      </Route>
      <Route path="/dashboard/invoices">
        {() => <ProtectedRoute component={Invoices} />}
      </Route>
      <Route path="/dashboard/reports">
        {() => <ProtectedRoute component={Reports} />}
      </Route>
      <Route path="/dashboard/billing">
        {() => <ProtectedRoute component={Billing} />}
      </Route>
      <Route path="/dashboard/settings">
        {() => <ProtectedRoute component={Settings} />}
      </Route>
      <Route path="/dashboard/bank-transfer">
        {() => <ProtectedRoute component={BankTransfer} />}
      </Route>
      <Route path="/dashboard/plans">
        {() => <ProtectedRoute component={Plans} />}
      </Route>
      <Route path="/dashboard/checkout">
        {() => <ProtectedRoute component={Checkout} />}
      </Route>
      <Route path="/dashboard/payment/bank-transfer">
        {() => <ProtectedRoute component={BankTransferPayment} />}
      </Route>
      <Route path="/dashboard/payment/bank-transfer-checkout">
        {() => <ProtectedRoute component={BankTransferCheckout} />}
      </Route>

      {/* 404 */}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <AuthProvider>
          <TooltipProvider>
            <Toaster position="top-right" richColors />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
