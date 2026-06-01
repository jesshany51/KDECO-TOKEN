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
        <header className="flex items-center justify-between px-4 py-3 border-b border-border/50 bg-gradient-to-r from-card to-card/80 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="bg-white rounded-full p-0.5 flex-shrink-0 shadow-lg shadow-primary/20">
              <img src="/kdec-logo.png" alt="KDEC" className="h-8 w-8 object-contain" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold tracking-tight text-sm leading-tight text-primary">KDEC</span>
              <span className="text-[10px] text-muted-foreground leading-none font-medium">Children's Ministry</span>
            </div>
          </div>
          {session?.role && (
            <Button variant="ghost" size="icon" onClick={handleLogout} data-testid="button-logout" className="rounded-full">
              <LogOut className="w-5 h-5 text-muted-foreground" />
            </Button>
          )}
        </header>

        <main className="flex-1 overflow-y-auto pb-20">
          {children}
        </main>

        {session?.role === "leader" && (
          <nav className="absolute bottom-0 left-0 right-0 border-t border-border/50 bg-card/90 backdrop-blur-xl flex">
            <Link href="/leader/dashboard" className="flex-1 flex flex-col items-center py-3 gap-1 text-muted-foreground hover:text-primary transition-colors">
              <Home className="w-5 h-5" />
              <span className="text-[10px] font-bold">Roster</span>
            </Link>
            <Link href="/leader/attendance" className="flex-1 flex flex-col items-center py-3 gap-1 text-muted-foreground hover:text-primary transition-colors">
              <CalendarCheck className="w-5 h-5" />
              <span className="text-[10px] font-bold">Attendance</span>
            </Link>
            <Link href="/leader/transactions" className="flex-1 flex flex-col items-center py-3 gap-1 text-muted-foreground hover:text-primary transition-colors">
              <List className="w-5 h-5" />
              <span className="text-[10px] font-bold">Transactions</span>
            </Link>
            {isAdmin && (
              <Link href="/leader/manage" className="flex-1 flex flex-col items-center py-3 gap-1 text-muted-foreground hover:text-primary transition-colors">
                <Settings className="w-5 h-5" />
                <span className="text-[10px] font-bold">Manage</span>
              </Link>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}
