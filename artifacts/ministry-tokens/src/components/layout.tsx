import { ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Link, useLocation } from "wouter";
import { LogOut, Home, List } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Layout({ children }: { children: ReactNode }) {
  const { session, logout } = useAuth();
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
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center font-bold text-primary-foreground">
              M
            </div>
            <span className="font-semibold tracking-tight">MinistryTokens</span>
          </div>
          {session?.role && (
            <Button variant="ghost" size="icon" onClick={handleLogout}>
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
              <span className="text-[10px] font-medium">Dashboard</span>
            </Link>
            <Link href="/leader/transactions" className="flex-1 flex flex-col items-center py-3 gap-1 text-muted-foreground hover:text-foreground">
              <List className="w-5 h-5" />
              <span className="text-[10px] font-medium">Transactions</span>
            </Link>
          </nav>
        )}
      </div>
    </div>
  );
}
