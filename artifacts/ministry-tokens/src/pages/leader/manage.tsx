import { useState } from "react";
import { Layout } from "@/components/layout";
import { useStudents } from "@/hooks/use-students";
import { useLeaders } from "@/hooks/use-leaders";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { UserPlus, Shield, User, Eye, EyeOff } from "lucide-react";
import { useLocation } from "wouter";

export default function ManagePage() {
  const { isAdmin } = useAuth();
  const [, setLocation] = useLocation();
  const { students, addStudent } = useStudents();
  const { leaders, addLeader, usernameExists } = useLeaders();
  const { toast } = useToast();

  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showAddLeader, setShowAddLeader] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [studentForm, setStudentForm] = useState({ name: "", parent_email: "" });
  const [leaderForm, setLeaderForm] = useState({ name: "", username: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isAdmin) {
    return (
      <Layout>
        <div className="p-8 text-center text-muted-foreground">
          <Shield className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p className="font-semibold">Admin access only</p>
        </div>
      </Layout>
    );
  }

  const handleAddStudent = () => {
    const errs: Record<string, string> = {};
    if (!studentForm.name.trim()) errs.name = "Name is required";
    if (!studentForm.parent_email.trim()) errs.parent_email = "Parent email is required";
    if (Object.keys(errs).length) { setErrors(errs); return; }

    addStudent({ name: studentForm.name.trim(), parent_email: studentForm.parent_email.trim(), current_tokens: 0 });
    toast({ title: "Student Added", description: `${studentForm.name} has been enrolled.`, className: "bg-green-900 border-green-800" });
    setStudentForm({ name: "", parent_email: "" });
    setErrors({});
    setShowAddStudent(false);
  };

  const handleAddLeader = () => {
    const errs: Record<string, string> = {};
    if (!leaderForm.name.trim()) errs.lname = "Name is required";
    if (!leaderForm.username.trim()) errs.username = "Username is required";
    if (!leaderForm.password.trim()) errs.password = "Password is required";
    if (leaderForm.password.length < 4) errs.password = "Password must be at least 4 characters";
    if (usernameExists(leaderForm.username)) errs.username = "Username already taken";
    if (Object.keys(errs).length) { setErrors(errs); return; }

    addLeader({ name: leaderForm.name.trim(), username: leaderForm.username.trim(), password: leaderForm.password });
    toast({ title: "Leader Account Created", description: `${leaderForm.name} can now sign in.`, className: "bg-green-900 border-green-800" });
    setLeaderForm({ name: "", username: "", password: "" });
    setErrors({});
    setShowAddLeader(false);
  };

  return (
    <Layout>
      <div className="p-4 space-y-6">
        <div>
          <h1 className="text-xl font-bold">Manage</h1>
          <p className="text-sm text-muted-foreground">Admin-only account management</p>
        </div>

        {/* Leaders section */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Shield className="w-4 h-4 text-primary" />
                Leaders
                <Badge variant="secondary" className="text-xs">{leaders.length}</Badge>
              </CardTitle>
              <Button size="sm" onClick={() => { setShowAddLeader(true); setErrors({}); }}>
                <UserPlus className="w-4 h-4 mr-1" /> Add Leader
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 pt-0">
            {leaders.map((leader) => (
              <div key={leader.id} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                    <Shield className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <div className="font-medium text-sm">{leader.name}</div>
                    <div className="text-xs text-muted-foreground">@{leader.username}</div>
                  </div>
                </div>
                {leader.isAdmin && (
                  <Badge className="text-[10px] bg-primary/20 text-primary hover:bg-primary/20 border-primary/20">Admin</Badge>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <Separator />

        {/* Students section */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                Students
                <Badge variant="secondary" className="text-xs">{students.length}</Badge>
              </CardTitle>
              <Button size="sm" onClick={() => { setShowAddStudent(true); setErrors({}); }}>
                <UserPlus className="w-4 h-4 mr-1" /> Add Student
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 pt-0">
            {students.map((student) => (
              <div key={student.id} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                    <User className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <div className="font-medium text-sm">{student.name}</div>
                    <div className="text-xs text-muted-foreground">{student.parent_email}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-primary font-mono">{student.current_tokens}</div>
                  <div className="text-[10px] text-muted-foreground uppercase">tokens</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Add Student Dialog */}
      <Dialog open={showAddStudent} onOpenChange={setShowAddStudent}>
        <DialogContent className="max-w-[380px] w-[95%] bg-background border-border">
          <DialogHeader>
            <DialogTitle>Add New Student</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="s-name">Full Name</Label>
              <Input
                id="s-name"
                data-testid="input-student-name"
                placeholder="e.g. John Smith"
                value={studentForm.name}
                onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
              />
              {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="s-email">Parent Email</Label>
              <Input
                id="s-email"
                data-testid="input-student-email"
                type="email"
                placeholder="parent@email.com"
                value={studentForm.parent_email}
                onChange={(e) => setStudentForm({ ...studentForm, parent_email: e.target.value })}
              />
              {errors.parent_email && <p className="text-xs text-destructive">{errors.parent_email}</p>}
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowAddStudent(false)}>Cancel</Button>
              <Button className="flex-1" data-testid="button-add-student" onClick={handleAddStudent}>Add Student</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Leader Dialog */}
      <Dialog open={showAddLeader} onOpenChange={setShowAddLeader}>
        <DialogContent className="max-w-[380px] w-[95%] bg-background border-border">
          <DialogHeader>
            <DialogTitle>Add New Leader</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="l-name">Full Name</Label>
              <Input
                id="l-name"
                data-testid="input-leader-name"
                placeholder="e.g. Pastor John"
                value={leaderForm.name}
                onChange={(e) => setLeaderForm({ ...leaderForm, name: e.target.value })}
              />
              {errors.lname && <p className="text-xs text-destructive">{errors.lname}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="l-username">Username</Label>
              <Input
                id="l-username"
                data-testid="input-leader-username"
                placeholder="e.g. john_pastor"
                value={leaderForm.username}
                onChange={(e) => setLeaderForm({ ...leaderForm, username: e.target.value })}
              />
              {errors.username && <p className="text-xs text-destructive">{errors.username}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="l-password">Password</Label>
              <div className="relative">
                <Input
                  id="l-password"
                  data-testid="input-leader-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Min 4 characters"
                  value={leaderForm.password}
                  onChange={(e) => setLeaderForm({ ...leaderForm, password: e.target.value })}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowAddLeader(false)}>Cancel</Button>
              <Button className="flex-1" data-testid="button-add-leader" onClick={handleAddLeader}>Create Account</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
