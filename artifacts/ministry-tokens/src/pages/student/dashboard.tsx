import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { useStudents } from "@/hooks/use-students";
import { useTransactions } from "@/hooks/use-transactions";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Trophy, History } from "lucide-react";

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
        <div className="text-center space-y-2 py-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 text-primary mb-4">
            <Trophy className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold">{student.name}</h1>
          <p className="text-muted-foreground text-sm">Keep up the great work!</p>
        </div>

        <Card className="bg-gradient-to-br from-primary/20 to-card border-primary/20 overflow-hidden relative">
          <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-primary/20 rounded-full blur-2xl pointer-events-none" />
          <CardContent className="p-8 text-center">
            <div className="text-7xl font-bold font-mono tracking-tighter text-primary drop-shadow-sm">
              {student.current_tokens}
            </div>
            <div className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mt-2">
              Total Tokens
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <History className="w-4 h-4" /> Activity Log
          </h2>
          <div className="space-y-3">
            {txns.map(txn => (
              <Card key={txn.id} className="bg-card border-border/50">
                <CardContent className="p-4 flex justify-between items-center">
                  <div>
                    <div className="font-medium">{txn.reason}</div>
                    <div className="text-xs text-muted-foreground mt-1">{format(new Date(txn.timestamp), "MMM d, h:mm a")}</div>
                  </div>
                  <Badge variant={txn.amount > 0 ? "default" : "destructive"} className={`text-base px-3 py-1 ${txn.amount > 0 ? "bg-green-500/20 text-green-500" : ""}`}>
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
