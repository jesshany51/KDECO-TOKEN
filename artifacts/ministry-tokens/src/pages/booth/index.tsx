import { useState } from "react";
import { useLocation } from "wouter";
import { useStudents } from "@/hooks/use-students";
import { useAuth } from "@/hooks/use-auth";
import { useTransactionsStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, LogOut, Plus, Minus, Coins, ShoppingBag } from "lucide-react";
import { GRADE_LABELS, Grade } from "@/lib/store";

interface TxForm {
  amount: string;
  reason: string;
  type: "add" | "subtract";
}

export default function BoothPage() {
  const { session, logout } = useAuth();
  const { students, updateTokens } = useStudents();
  const [transactions, setTransactions] = useTransactionsStore();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [search, setSearch] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [form, setForm] = useState<TxForm>({ amount: "", reason: "", type: "subtract" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleLogout = () => {
    logout();
    setLocation("/login");
  };

  const filtered = students.filter((s) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q);
  });

  const selectedStudent = students.find((s) => s.id === selectedStudentId);

  const handleOpenStudent = (id: string) => {
    setSelectedStudentId(id);
    setForm({ amount: "", reason: "", type: "subtract" });
    setErrors({});
  };

  const handleTransaction = async () => {
    const errs: Record<string, string> = {};
    const amt = parseInt(form.amount, 10);
    if (!form.amount || isNaN(amt) || amt <= 0) errs.amount = "Enter a valid positive number";
    if (!form.reason.trim()) errs.reason = "Please describe what was bought or the reason";
    if (Object.keys(errs).length) { setErrors(errs); return; }

    const finalAmount = form.type === "subtract" ? -amt : amt;

    if (form.type === "subtract" && selectedStudent && selectedStudent.current_tokens + finalAmount < 0) {
      setErrors({ amount: `Not enough tokens. Disciple has ${selectedStudent.current_tokens} tokens.` });
      return;
    }

    await updateTokens({ id: selectedStudentId!, amount: finalAmount, reason: form.reason.trim(), leaderName: `[Booth] ${session?.boothAdminName || "Booth Admin"}` });

    const tx = {
      id: "tx_" + Math.random().toString(36).substring(2, 9),
      student_id: selectedStudentId!,
      amount: finalAmount,
      reason: form.reason.trim(),
      timestamp: new Date().toISOString(),
      leader_name: `[Booth] ${session?.boothAdminName || "Booth Admin"}`,
    };
    setTransactions([...(transactions || []), tx]);

    toast({
      title: form.type === "subtract" ? "Tokens Redeemed" : "Tokens Added",
      description: `${Math.abs(finalAmount)} tokens ${form.type === "subtract" ? "deducted from" : "added to"} ${selectedStudent?.name}`,
    });

    setSelectedStudentId(null);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-background text-foreground flex justify-center">
      <div className="w-full max-w-[430px] flex flex-col min-h-[100dvh] border-x border-border/50">
        <header className="flex items-center justify-between px-4 py-3 border-b border-border/50 bg-gradient-to-r from-card to-card/80 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="bg-white rounded-full p-0.5 flex-shrink-0 shadow-lg shadow-primary/20">
              <img src="/kdec-logo.png" alt="KDEC" className="h-8 w-8 object-contain" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm leading-tight text-primary">KDECO Booth</span>
              <span className="text-[10px] text-muted-foreground leading-tight font-medium">{session?.boothAdminName}</span>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout} className="rounded-full">
            <LogOut className="w-5 h-5 text-muted-foreground" />
          </Button>
        </header>

        <div className="p-4 space-y-4 flex-1">
          {/* Photo banner */}
          <div className="rounded-2xl overflow-hidden h-24 relative border border-primary/20 shadow-lg shadow-primary/5">
            <img src="/images/photo-group.jpg" alt="KDEC Group" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/60 to-transparent" />
            <div className="absolute bottom-3 left-4">
              <h2 className="text-lg font-extrabold text-foreground leading-tight">Token Redemption</h2>
              <p className="text-xs text-muted-foreground font-medium">Search a disciple to add or redeem tokens</p>
            </div>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or disciple ID..."
              className="pl-9 bg-card border-border/50"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </div>

          <div className="space-y-2">
            {filtered.length === 0 && (
              <div className="text-center py-12 text-muted-foreground text-sm">
                No disciples found
              </div>
            )}
            {filtered.map((student) => (
              <Card
                key={student.id}
                className="border-border/50 cursor-pointer hover:bg-muted/30 transition-colors active:scale-[0.99] hover:border-primary/20"
                onClick={() => handleOpenStudent(student.id)}
              >
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center font-bold text-primary text-sm shadow-sm">
                      {student.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-bold">{student.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {student.grade ? GRADE_LABELS[student.grade as Grade] : student.id}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold text-primary text-lg">{student.current_tokens}</div>
                    <div className="text-xs text-muted-foreground font-bold">tokens</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <Dialog open={!!selectedStudentId} onOpenChange={(open) => !open && setSelectedStudentId(null)}>
          <DialogContent className="max-w-[380px] mx-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 font-extrabold">
                <ShoppingBag className="w-5 h-5 text-primary" />
                {selectedStudent?.name}
              </DialogTitle>
            </DialogHeader>

            {selectedStudent && (
              <div className="space-y-5">
                <div className="flex items-center justify-between bg-primary/10 rounded-lg p-3 border border-primary/20">
                  <span className="text-sm text-muted-foreground font-medium">Current balance</span>
                  <div className="flex items-center gap-1 font-extrabold text-xl text-primary">
                    <Coins className="w-5 h-5" />
                    {selectedStudent.current_tokens}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant={form.type === "subtract" ? "default" : "outline"}
                    className="flex-1 gap-2 font-bold"
                    onClick={() => setForm((f) => ({ ...f, type: "subtract" }))}
                  >
                    <Minus className="w-4 h-4" /> Redeem
                  </Button>
                  <Button
                    variant={form.type === "add" ? "default" : "outline"}
                    className="flex-1 gap-2 font-bold"
                    onClick={() => setForm((f) => ({ ...f, type: "add" }))}
                  >
                    <Plus className="w-4 h-4" /> Add
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label className="font-bold">Tokens</Label>
                  <Input
                    type="number"
                    min="1"
                    placeholder="e.g. 50"
                    value={form.amount}
                    onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                    className="bg-background/50"
                  />
                  {errors.amount && <p className="text-xs text-destructive">{errors.amount}</p>}
                </div>

                <div className="space-y-2">
                  <Label className="font-bold">{form.type === "subtract" ? "What did they buy?" : "Reason for adding"}</Label>
                  <Input
                    placeholder={form.type === "subtract" ? "e.g. Candy pack, Sticker set..." : "e.g. Bible memory, Attendance bonus..."}
                    value={form.reason}
                    onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
                    className="bg-background/50"
                  />
                  {errors.reason && <p className="text-xs text-destructive">{errors.reason}</p>}
                </div>

                <Button
                  className="w-full font-bold text-primary-foreground"
                  variant={form.type === "subtract" ? "destructive" : "default"}
                  onClick={handleTransaction}
                >
                  {form.type === "subtract"
                    ? `Redeem ${form.amount || "?"} tokens`
                    : `Add ${form.amount || "?"} tokens`}
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
