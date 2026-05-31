import { useState } from "react";
import { Layout } from "@/components/layout";
import { useStudents } from "@/hooks/use-students";
import { useTransactions } from "@/hooks/use-transactions";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, User, Plus, Minus, History, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { GRADE_LABELS, Grade } from "@/lib/store";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";

export default function LeaderDashboard() {
  const { students, updateTokens } = useStudents();
  const { getStudentTransactions } = useTransactions();
  const { session, isAdmin, assignedGrade } = useAuth();
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  const [amount, setAmount] = useState<number | "">("");
  const [reason, setReason] = useState("");

  const [confirmSub, setConfirmSub] = useState<{ amount: number, reason: string } | null>(null);

  const viewableStudents = isAdmin ? students : students?.filter(s => s.grade === assignedGrade) || [];
  const filteredStudents = viewableStudents.filter(s => s.name.toLowerCase().includes(search.toLowerCase())) || [];
  
  const selectedStudent = selectedStudentId ? students?.find(s => s.id === selectedStudentId) : null;
  const selectedStudentTxns = selectedStudentId ? getStudentTransactions(selectedStudentId) : [];

  const todayTxns = (() => {
    const all = (students || []).flatMap(s => (s as any).transactions || []);
    return all.filter((t: any) => new Date(t.timestamp).toDateString() === new Date().toDateString());
  })();
  const tokensToday = todayTxns.reduce((acc: number, t: any) => acc + (t.amount > 0 ? t.amount : 0), 0);

  const handleApplyTokens = (amt: number, rsn: string) => {
    if (!selectedStudentId || !session?.leaderName || !rsn.trim()) return;

    if (amt < 0) {
      setConfirmSub({ amount: amt, reason: rsn });
      return;
    }

    executeTokenChange(amt, rsn);
  };

  const executeTokenChange = async (amt: number, rsn: string) => {
    if (!selectedStudentId || !session?.leaderName) return;

    try {
      await updateTokens({ id: selectedStudentId, amount: amt, reason: rsn, leaderName: session.leaderName });
      if (amt > 0) {
        toast({ title: "Tokens Added", description: `Added ${amt} to ${selectedStudent?.name}`, className: "bg-accent/20 border-accent/30" });
      } else {
        toast({ title: "Tokens Deducted", description: `Deducted ${Math.abs(amt)} from ${selectedStudent?.name}`, variant: "destructive" });
      }
      setAmount("");
      setReason("");
      setConfirmSub(null);
    } catch (e: any) {
      toast({ title: "Error", description: e.message || "Failed to update tokens", variant: "destructive" });
    }
  };

  if (!isAdmin && !assignedGrade) {
    return (
      <Layout>
        <div className="p-8 flex flex-col items-center justify-center text-center text-muted-foreground h-full mt-20">
          <ShieldAlert className="w-16 h-16 mb-4 text-muted-foreground/30" />
          <h2 className="text-xl font-bold text-foreground mb-2">No Class Assigned</h2>
          <p>You have not been assigned to a class yet.<br/>Please contact an administrator.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-4 space-y-6">
        {/* Photo banner */}
        <div className="rounded-2xl overflow-hidden h-28 relative border border-primary/20 shadow-lg shadow-primary/5">
          <img src="/images/photo-group.jpg" alt="KDEC Group" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/60 to-transparent" />
          <div className="absolute bottom-3 left-4">
            <h1 className="text-xl font-extrabold text-foreground leading-tight">Class Roster</h1>
            <p className="text-xs text-muted-foreground font-medium">
              {isAdmin ? "All Classes (Admin)" : (assignedGrade ? GRADE_LABELS[assignedGrade as Grade] : "No Class")}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Card className="bg-primary/10 border-primary/30 shadow-sm shadow-primary/5">
            <CardContent className="p-4">
              <div className="text-2xl font-extrabold text-primary">{viewableStudents.length}</div>
              <div className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Total Disciples</div>
            </CardContent>
          </Card>
          <Card className="bg-primary/10 border-primary/30 shadow-sm shadow-primary/5">
            <CardContent className="p-4">
              <div className="text-2xl font-extrabold text-primary">{tokensToday}</div>
              <div className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Tokens Today</div>
            </CardContent>
          </Card>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search disciples..." 
            className="pl-9 bg-card border-border/50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="grid gap-3">
          {filteredStudents.map(student => (
            <Card key={student.id} className="cursor-pointer hover:bg-muted/50 transition-colors border-border/50 hover:border-primary/20" onClick={() => setSelectedStudentId(student.id)}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center shadow-sm">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-bold">{student.name}</div>
                    <div className="text-xs text-muted-foreground">{isAdmin && student.grade ? GRADE_LABELS[student.grade as Grade] : `ID: ${student.id}`}</div>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <div className="text-xl font-extrabold font-mono tracking-tighter text-primary">
                    {student.current_tokens}
                  </div>
                  <div className="text-[10px] text-muted-foreground font-bold uppercase">Tokens</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Dialog open={!!selectedStudentId} onOpenChange={(open) => !open && setSelectedStudentId(null)}>
        <DialogContent className="max-w-[400px] w-[95%] p-0 overflow-hidden bg-background border-border">
          {selectedStudent && (
            <>
              <DialogHeader className="p-6 bg-card border-b border-border/50">
                <DialogTitle className="text-2xl font-extrabold">{selectedStudent.name}</DialogTitle>
                <div className="text-sm text-muted-foreground">{selectedStudent.grade ? GRADE_LABELS[selectedStudent.grade as Grade] : ""}</div>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-4xl font-extrabold text-primary tracking-tighter">{selectedStudent.current_tokens}</span>
                  <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Tokens Available</span>
                </div>
              </DialogHeader>
              
              <div className="p-6 space-y-6">
                <div className="space-y-3">
                  <Label className="font-bold">Quick Add</Label>
                  <div className="flex gap-2">
                    {[1, 5, 10].map(val => (
                      <Button key={val} variant="outline" className="flex-1 bg-accent/15 hover:bg-accent/25 text-accent border-accent/30 font-bold" onClick={() => { setAmount(val); if(!reason) setReason("Quick Add"); }}>
                        +{val}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="font-bold">Quick Deduct</Label>
                  <div className="flex gap-2">
                    {[1, 5, 10].map(val => (
                      <Button key={val} variant="outline" className="flex-1 bg-destructive/15 hover:bg-destructive/25 text-destructive border-destructive/30 font-bold" onClick={() => { setAmount(-val); if(!reason) setReason("Quick Deduct"); }}>
                        -{val}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="font-bold">Custom Amount</Label>
                      <Input type="number" placeholder="0" value={amount} onChange={e => setAmount(parseInt(e.target.value) || "")} />
                    </div>
                    <div className="space-y-2">
                      <Label className="font-bold">Reason *</Label>
                      <Input placeholder="Why?" value={reason} onChange={e => setReason(e.target.value)} />
                    </div>
                  </div>
                  <Button 
                    className="w-full font-bold text-primary-foreground" 
                    disabled={!amount || !reason.trim() || amount === 0}
                    onClick={() => handleApplyTokens(amount as number, reason)}
                  >
                    Apply Change
                  </Button>
                </div>

                <Separator />

                <div>
                  <Label className="flex items-center gap-2 mb-3 text-muted-foreground font-bold"><History className="w-4 h-4" /> Recent History</Label>
                  <ScrollArea className="h-[150px]">
                    <div className="space-y-3 pr-4">
                      {selectedStudentTxns.slice(0, 5).map(txn => (
                        <div key={txn.id} className="flex justify-between items-start text-sm">
                          <div>
                            <div className="font-semibold">{txn.reason}</div>
                            <div className="text-xs text-muted-foreground">{format(new Date(txn.timestamp), "MMM d, h:mm a")}</div>
                          </div>
                          <Badge variant={txn.amount > 0 ? "default" : "destructive"} className={txn.amount > 0 ? "bg-accent/20 text-accent hover:bg-accent/20 border-accent/30" : ""}>
                            {txn.amount > 0 ? "+" : ""}{txn.amount}
                          </Badge>
                        </div>
                      ))}
                      {selectedStudentTxns.length === 0 && (
                        <div className="text-center text-muted-foreground text-sm py-4">No transactions yet</div>
                      )}
                    </div>
                  </ScrollArea>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!confirmSub} onOpenChange={(open) => !open && setConfirmSub(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deduct Tokens?</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to deduct {Math.abs(confirmSub?.amount || 0)} tokens for "{confirmSub?.reason}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => confirmSub && executeTokenChange(confirmSub.amount, confirmSub.reason)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Deduct Tokens
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
}
