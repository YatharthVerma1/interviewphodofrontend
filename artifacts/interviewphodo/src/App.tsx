import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { AuthGuard } from "@/components/AuthGuard";

import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import LoginPage from "@/pages/login";
import DashboardPage from "@/pages/dashboard";
import PracticePage from "@/pages/practice";
import InterviewPage from "@/pages/interview";
import ReportPage from "@/pages/report";
import ProgressPage from "@/pages/progress";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/login" component={LoginPage} />
      
      <Route path="/dashboard">
        <AuthGuard><DashboardPage /></AuthGuard>
      </Route>
      <Route path="/practice">
        <AuthGuard><PracticePage /></AuthGuard>
      </Route>
      <Route path="/interview/:sessionId">
        {params => <AuthGuard><InterviewPage sessionId={params.sessionId} /></AuthGuard>}
      </Route>
      <Route path="/report/:sessionId">
        {params => <AuthGuard><ReportPage sessionId={params.sessionId} /></AuthGuard>}
      </Route>
      <Route path="/progress">
        <AuthGuard><ProgressPage /></AuthGuard>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
