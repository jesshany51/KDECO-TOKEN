import { ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Link, useLocation } from "wouter";
import { LogOut, Home, List, Settings, CalendarCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Layout({ children }: { children: ReactNode }) {
  const { session, logout, isAdmin } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogout = () => {
    logout();
    setLocation("/login");
  };

  return (
    <div className="min-h-[100dvh] w-full bg-background text-foreground flex justify-center">
      <div className="w-full max-w-[430px] flex flex-col min-h-[100dvh] border-x border-border/50 relative">
        <header className="flex items-center justify-between px-4 py-4 border-b border-border/50 bg-card">
          <div className="flex items-center gap-2">
            <div className="bg-white rounded-full p-0.5 flex-shrink-0">
              <img src="/kdec-logo.png" alt="KDEC" className="h-7 w-7 object-contain" />
            </div>
            <span className="font-semibold tracking-tight text-sm leading-tight">KDEC Children's Ministry</span>
          </div>
          {session?.role && (
            <Button variant="ghost" size="icon" onClick={handleLogout} data-testid="button-logout">
              <LogOut className="w-5 h-5" />
            </Button>
          )}
        </header>

        <main className="flex-1 overflow-y-auto pb-20">
          {children}
        </main>

        {session?.role === "leader" && (
          <nav className="absolute bottom-0 left-0 right-0 border-t border-border/50 bg-card/80 backdrop-blur-xl flex">
            <Link href="/leader/dashboard" className="flex-1 flex flex-col items-center py-3 gap-1 text-muted-foreground hover:text-foreground">
              <Home className="w-5 h-5" />
              <span className="text-[10px] font-medium">Roster</span>
            </Link>
            <Link href="/leader/attendance" className="flex-1 flex flex-col items-center py-3 gap-1 text-muted-foreground hover:text-foreground">
              <CalendarCheck className="w-5 h-5" />
              <span className="text-[10px] font-medium">Attendance</span>
            </Link>
            <Link href="/leader/transactions" className="flex-1 flex flex-col items-center py-3 gap-1 text-muted-foreground hover:text-foreground">
              <List className="w-5 h-5" />
              <span className="text-[10px] font-medium">Transactions</span>
            </Link>
            {isAdmin && (
              <Link href="/leader/manage" className="flex-1 flex flex-col items-center py-3 gap-1 text-muted-foreground hover:text-foreground">
                <Settings className="w-5 h-5" />
                <span className="text-[10px] font-medium">Manage</span>
              </Link>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}
