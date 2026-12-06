import { useEffect } from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Analytics } from "@vercel/analytics/react";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { initStore, useSession } from "@/lib/store";

import Login from "@/pages/login";
import LeaderDashboard from "@/pages/leader/dashboard";
import LeaderTransactions from "@/pages/leader/transactions";
import ManagePage from "@/pages/leader/manage";
import AttendancePage from "@/pages/leader/attendance";
import StudentDashboard from "@/pages/student/dashboard";
import BoothPage from "@/pages/booth/index";

const queryClient = new QueryClient();

type AppRole = "leader" | "student" | "booth";

function ProtectedRoute({ component: Component, allowedRole }: { component: any, allowedRole: AppRole }) {
  const [session] = useSession();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!session?.role) {
      setLocation("/login");
    } else if (session.role !== allowedRole) {
      if (session.role === "student") setLocation("/student/dashboard");
      else if (session.role === "leader") setLocation("/leader/dashboard");
      else if (session.role === "booth") setLocation("/booth");
    }
  }, [session?.role, allowedRole, setLocation]);

  if (session?.role !== allowedRole) return null;

  return <Component />;
}

function Router() {
  const [session] = useSession();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (window.location.pathname === "/") {
      if (session?.role === "leader") setLocation("/leader/dashboard");
      else if (session?.role === "student") setLocation("/student/dashboard");
      else if (session?.role === "booth") setLocation("/booth");
      else setLocation("/login");
    }
  }, [session?.role, setLocation]);

  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/leader/dashboard">
        {() => <ProtectedRoute component={LeaderDashboard} allowedRole="leader" />}
      </Route>
      <Route path="/leader/transactions">
        {() => <ProtectedRoute component={LeaderTransactions} allowedRole="leader" />}
      </Route>
      <Route path="/leader/attendance">
        {() => <ProtectedRoute component={AttendancePage} allowedRole="leader" />}
      </Route>
      <Route path="/leader/manage">
        {() => <ProtectedRoute component={ManagePage} allowedRole="leader" />}
      </Route>
      <Route path="/student/dashboard">
        {() => <ProtectedRoute component={StudentDashboard} allowedRole="student" />}
      </Route>
      <Route path="/booth">
        {() => <ProtectedRoute component={BoothPage} allowedRole="booth" />}
      </Route>
      <Route path="/" component={() => null} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    initStore();
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
        <Analytics />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
