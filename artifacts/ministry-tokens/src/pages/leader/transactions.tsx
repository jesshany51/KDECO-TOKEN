import { useState } from "react";
import { Layout } from "@/components/layout";
import { useTransactions } from "@/hooks/use-transactions";
import { useStudents } from "@/hooks/use-students";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function LeaderTransactions() {
  const { transactions } = useTransactions();
  const { students } = useStudents();
  const { isAdmin, assignedGrade } = useAuth();
  const [search, setSearch] = useState("");

  const viewableStudents = isAdmin ? students : students?.filter(s => s.grade === assignedGrade) || [];
  const viewableStudentIds = new Set(viewableStudents.map(s => s.id));

  const enrichedTxns = transactions?.filter(t => viewableStudentIds.has(t.student_id)).map(t => ({
    ...t,
    studentName: students?.find(s => s.id === t.student_id)?.name || "Unknown"
  })) || [];

  const filteredTxns = enrichedTxns.filter(t => 
    t.studentName.toLowerCase().includes(search.toLowerCase()) ||
    t.reason.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="p-4 space-y-6">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by student or reason..." 
            className="pl-9 bg-card border-border/50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="space-y-3">
          {filteredTxns.map(txn => (
            <Card key={txn.id} className="bg-card border-border/50">
              <CardContent className="p-4 flex flex-col gap-2">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-semibold">{txn.studentName}</div>
                    <div className="text-sm">{txn.reason}</div>
                  </div>
                  <Badge variant={txn.amount > 0 ? "default" : "destructive"} className={txn.amount > 0 ? "bg-green-500/20 text-green-500" : ""}>
                    {txn.amount > 0 ? "+" : ""}{txn.amount}
                  </Badge>
                </div>
                <div className="flex justify-between items-center text-[10px] text-muted-foreground uppercase font-semibold tracking-wider">
                  <span>{format(new Date(txn.timestamp), "MMM d, yyyy h:mm a")}</span>
                  <span>{txn.leader_name}</span>
                </div>
              </CardContent>
            </Card>
          ))}

          {filteredTxns.length === 0 && (
            <div className="text-center py-10 text-muted-foreground">
              No transactions found
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
