import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { useStudents } from "@/hooks/use-students";
import { useTransactions } from "@/hooks/use-transactions";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Trophy, History, Sparkles } from "lucide-react";

export default function StudentDashboard() {
  const { session } = useAuth();
  const { getStudent } = useStudents();
  const { getStudentTransactions } = useTransactions();

  const student = session?.studentId ? getStudent(session.studentId) : null;
  const txns = session?.studentId ? getStudentTransactions(session.studentId) : [];

  if (!student) {
    return <Layout><div className="p-4 text-center">Disciple not found</div></Layout>;
  }

  return (
    <Layout>
      <div className="p-4 space-y-6">
        {/* Photo banner */}
        <div className="rounded-2xl overflow-hidden h-32 relative border border-primary/20 shadow-lg shadow-primary/5">
          <img src="/images/photo-kids.jpg" alt="KDEC Kids" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/20 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4">
            <h1 className="text-xl font-extrabold text-foreground leading-tight">Welcome, {student.name}!</h1>
          </div>
        </div>

        <div className="text-center space-y-1 py-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/15 text-primary mb-2 shadow-lg shadow-primary/10">
            <Sparkles className="w-7 h-7" />
          </div>
          <p className="text-muted-foreground text-sm font-medium">Keep up the great work!</p>
        </div>

        <Card className="bg-gradient-to-br from-primary/20 to-card border-primary/30 overflow-hidden relative shadow-lg shadow-primary/5">
          <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-primary/20 rounded-full blur-2xl pointer-events-none" />
          <CardContent className="p-8 text-center">
            <div className="text-7xl font-extrabold font-mono tracking-tighter text-primary drop-shadow-sm">
              {student.current_tokens}
            </div>
            <div className="text-sm font-bold uppercase tracking-widest text-muted-foreground mt-2">
              Total Tokens
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <History className="w-4 h-4" /> Activity Log
          </h2>
          <div className="space-y-3">
            {txns.map(txn => (
              <Card key={txn.id} className="bg-card border-border/50 hover:border-primary/20 transition-colors">
                <CardContent className="p-4 flex justify-between items-center">
                  <div>
                    <div className="font-semibold text-sm">{txn.reason}</div>
                    <div className="text-xs text-muted-foreground mt-1">{format(new Date(txn.timestamp), "MMM d, h:mm a")}</div>
                  </div>
                  <Badge variant={txn.amount > 0 ? "default" : "destructive"} className={`text-base px-3 py-1 font-bold ${txn.amount > 0 ? "bg-accent/20 text-accent border-accent/30" : ""}`}>
                    {txn.amount > 0 ? "+" : ""}{txn.amount}
                  </Badge>
                </CardContent>
              </Card>
            ))}
            {txns.length === 0 && (
              <div className="text-center py-8 text-muted-foreground text-sm">
                No activity yet. Earn tokens by participating!
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
