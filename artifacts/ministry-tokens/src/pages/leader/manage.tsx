import { useState } from "react";
import { Layout } from "@/components/layout";
import { useStudents } from "@/hooks/use-students";
import { useLeaders } from "@/hooks/use-leaders";
import { useBoothAdmins } from "@/hooks/use-booth-admins";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { UserPlus, Shield, User, Eye, EyeOff, Search, Trash2, Edit2, Users, ShoppingBag } from "lucide-react";
import { GRADES, GRADE_LABELS, Grade } from "@/lib/store";

interface StudentForm {
  name: string;
  parent_email: string;
  grade: Grade | "";
}

interface LeaderForm {
  name: string;
  username: string;
  password: string;
  assignedGrade: Grade | "ADMIN" | "";
}

interface BoothForm {
  name: string;
  username: string;
  password: string;
}

export default function ManagePage() {
  const { isAdmin } = useAuth();
  const { students, addStudent, removeStudent } = useStudents();
  const { leaders, addLeader, updateLeaderGrade, removeLeader, usernameExists } = useLeaders();
  const { boothAdmins, addBoothAdmin, removeBoothAdmin, usernameExists: boothUsernameExists } = useBoothAdmins();
  const { toast } = useToast();

  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showAddLeader, setShowAddLeader] = useState(false);
  const [showAddBooth, setShowAddBooth] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showBoothPassword, setShowBoothPassword] = useState(false);

  const [studentForm, setStudentForm] = useState<StudentForm>({ name: "", parent_email: "", grade: "" });
  const [leaderForm, setLeaderForm] = useState<LeaderForm>({ name: "", username: "", password: "", assignedGrade: "" });
  const [boothForm, setBoothForm] = useState<BoothForm>({ name: "", username: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [studentSearch, setStudentSearch] = useState("");
  const [confirmDeleteStudent, setConfirmDeleteStudent] = useState<string | null>(null);
  const [confirmDeleteLeader, setConfirmDeleteLeader] = useState<string | null>(null);
  const [confirmDeleteBooth, setConfirmDeleteBooth] = useState<string | null>(null);

  const [expandedGrade, setExpandedGrade] = useState<Grade | null>(null);

  if (!isAdmin) {
    return (
      <Layout>
        <div className="p-8 text-center text-muted-foreground h-full flex flex-col items-center justify-center mt-20">
          <Shield className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
          <p className="font-semibold text-lg">Admin access only</p>
        </div>
      </Layout>
    );
  }

  const handleAddStudent = () => {
    const errs: Record<string, string> = {};
    if (!studentForm.name.trim()) errs.name = "Name is required";
    if (!studentForm.parent_email.trim()) errs.parent_email = "Parent email is required";
    if (!studentForm.grade) errs.grade = "Grade is required";
    if (Object.keys(errs).length) { setErrors(errs); return; }

    addStudent({ 
      name: studentForm.name.trim(), 
      parentEmail: studentForm.parent_email.trim(), 
      grade: studentForm.grade as Grade
    });
    toast({ title: "Disciple Added", description: `${studentForm.name} has been enrolled in ${GRADE_LABELS[studentForm.grade as Grade]}.`, className: "bg-accent/20 border-accent/30" });
    setStudentForm({ name: "", parent_email: "", grade: "" });
    setErrors({});
    setShowAddStudent(false);
  };

  const handleAddLeader = () => {
    const errs: Record<string, string> = {};
    if (!leaderForm.name.trim()) errs.lname = "Name is required";
    if (!leaderForm.username.trim()) errs.username = "Username is required";
    if (!leaderForm.password.trim()) errs.password = "Password is required";
    if (!leaderForm.assignedGrade) errs.assignedGrade = "Class assignment is required";
    if (leaderForm.password.length < 4) errs.password = "Password must be at least 4 characters";
    if (usernameExists(leaderForm.username)) errs.username = "Username already taken";
    if (Object.keys(errs).length) { setErrors(errs); return; }

    addLeader({ 
      name: leaderForm.name.trim(), 
      username: leaderForm.username.trim(), 
      password: leaderForm.password,
      isAdmin: leaderForm.assignedGrade === "ADMIN",
      assignedGrade: leaderForm.assignedGrade === "ADMIN" ? undefined : (leaderForm.assignedGrade as Grade)
    });
    toast({ title: "Leader Account Created", description: `${leaderForm.name} can now sign in.`, className: "bg-accent/20 border-accent/30" });
    setLeaderForm({ name: "", username: "", password: "", assignedGrade: "" });
    setErrors({});
    setShowAddLeader(false);
  };

  const handleDeleteStudent = () => {
    if (!confirmDeleteStudent) return;
    const student = students.find(s => s.id === confirmDeleteStudent);
    if (student) {
      removeStudent(student.id);
      toast({ title: "Disciple Removed", description: `${student.name} has been removed.`, variant: "destructive" });
    }
    setConfirmDeleteStudent(null);
  };

  const handleDeleteLeader = () => {
    if (!confirmDeleteLeader) return;
    const leader = leaders.find(l => l.id === confirmDeleteLeader);
    if (leader) {
      removeLeader(leader.id);
      toast({ title: "Leader Removed", description: `${leader.name}'s account has been deleted.`, variant: "destructive" });
    }
    setConfirmDeleteLeader(null);
  };

  const handleAddBoothAdmin = () => {
    const errs: Record<string, string> = {};
    if (!boothForm.name.trim()) errs.bname = "Name is required";
    if (!boothForm.username.trim()) errs.busername = "Username is required";
    if (boothForm.password.length < 4) errs.bpassword = "Password must be at least 4 characters";
    if (boothUsernameExists(boothForm.username)) errs.busername = "Username already taken";
    if (Object.keys(errs).length) { setErrors(errs); return; }

    addBoothAdmin({ name: boothForm.name.trim(), username: boothForm.username.trim(), password: boothForm.password });
    toast({ title: "Booth Admin Created", description: `${boothForm.name} can now sign in to the booth.` });
    setBoothForm({ name: "", username: "", password: "" });
    setErrors({});
    setShowAddBooth(false);
  };

  const handleDeleteBoothAdmin = () => {
    if (!confirmDeleteBooth) return;
    const admin = boothAdmins.find(b => b.id === confirmDeleteBooth);
    if (admin) {
      removeBoothAdmin(admin.id);
      toast({ title: "Booth Admin Removed", description: `${admin.name}'s booth access has been revoked.`, variant: "destructive" });
    }
    setConfirmDeleteBooth(null);
  };

  const filteredAllStudents = students.filter(s => 
    s.name.toLowerCase().includes(studentSearch.toLowerCase()) || 
    s.id.toLowerCase().includes(studentSearch.toLowerCase())
  );

  return (
    <Layout>
      <div className="p-4 space-y-6">
        {/* Photo banner */}
        <div className="rounded-2xl overflow-hidden h-28 relative border border-primary/20 shadow-lg shadow-primary/5">
          <img src="/images/photo-group.jpg" alt="KDEC Group" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/60 to-transparent" />
          <div className="absolute bottom-3 left-4">
            <h1 className="text-xl font-extrabold text-foreground leading-tight">Admin Panel</h1>
            <p className="text-xs text-muted-foreground font-medium">Manage leaders, classes, and disciples</p>
          </div>
        </div>

        <Tabs defaultValue="classes" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-muted/50">
            <TabsTrigger value="classes" className="text-xs px-1 font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Classes</TabsTrigger>
            <TabsTrigger value="leaders" className="text-xs px-1 font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Leaders</TabsTrigger>
            <TabsTrigger value="students" className="text-xs px-1 font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Disciples</TabsTrigger>
            <TabsTrigger value="booth" className="text-xs px-1 font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Booth</TabsTrigger>
          </TabsList>

          <TabsContent value="classes" className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-3">
              {GRADES.map((grade) => {
                const gradeStudents = students.filter(s => s.grade === grade);
                const assignedLeader = leaders.find(l => l.assignedGrade === grade && !l.isAdmin);
                const isExpanded = expandedGrade === grade;

                return (
                  <Card key={grade} className={`border-border/50 overflow-hidden transition-all ${isExpanded ? "col-span-2 ring-1 ring-primary shadow-lg shadow-primary/10" : ""}`}>
                    <CardHeader 
                      className={`p-4 cursor-pointer ${isExpanded ? "bg-muted/30" : "hover:bg-muted/30"}`}
                      onClick={() => setExpandedGrade(isExpanded ? null : grade)}
                    >
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-base">{GRADE_LABELS[grade]}</CardTitle>
                        <Badge variant="secondary" className="text-xs">{gradeStudents.length} <Users className="w-3 h-3 ml-1" /></Badge>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                        <Shield className="w-3 h-3" />
                        {assignedLeader ? assignedLeader.name : "No Leader"}
                      </div>
                    </CardHeader>
                    {isExpanded && (
                      <CardContent className="p-4 pt-0 border-t border-border/50">
                        <div className="space-y-3 mt-4">
                          {gradeStudents.map(student => (
                            <div key={student.id} className="flex items-center justify-between text-sm py-1 border-b border-border/30 last:border-0">
                              <span>{student.name}</span>
                              <span className="font-mono text-primary font-bold">{student.current_tokens} t</span>
                            </div>
                          ))}
                          {gradeStudents.length === 0 && (
                            <div className="text-center text-muted-foreground text-xs py-4">No disciples in this class.</div>
                          )}
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full mt-2 border-primary/30 hover:bg-primary/10 hover:text-primary"
                            onClick={() => {
                              setStudentForm({ ...studentForm, grade });
                              setShowAddStudent(true);
                            }}
                          >
                            <UserPlus className="w-4 h-4 mr-2" /> Add Disciple to Class
                          </Button>
                        </div>
                      </CardContent>
                    )}
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="leaders" className="space-y-4 pt-4">
            <div className="flex justify-end">
              <Button size="sm" onClick={() => { setShowAddLeader(true); setErrors({}); }}>
                <UserPlus className="w-4 h-4 mr-1" /> Add Leader
              </Button>
            </div>
            
            <div className="space-y-3">
              {leaders.map((leader) => (
                <Card key={leader.id} className="border-border/50">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                        <Shield className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="font-medium">{leader.name}</div>
                        <div className="text-xs text-muted-foreground">@{leader.username}</div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {leader.isAdmin ? (
                        <Badge className="bg-primary/20 text-primary hover:bg-primary/20 border-primary/20">Admin</Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs">{leader.assignedGrade ? GRADE_LABELS[leader.assignedGrade as Grade] : "No Class"}</Badge>
                      )}
                      <div className="flex items-center gap-1">
                        {!leader.isAdmin && (
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                                <Edit2 className="w-3 h-3 mr-1" /> Grade
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[200px] p-2">
                              <Select
                                value={leader.assignedGrade || "none"}
                                onValueChange={(val) => updateLeaderGrade({ id: leader.id, grade: val === "none" ? null : val as Grade })}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Assign Grade" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="none">No Class Assigned</SelectItem>
                                  {GRADES.map(g => (
                                    <SelectItem key={g} value={g}>{GRADE_LABELS[g]}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </PopoverContent>
                          </Popover>
                        )}
                        {!leader.isAdmin && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                            data-testid={`button-remove-leader-${leader.id}`}
                            onClick={() => setConfirmDeleteLeader(leader.id)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="students" className="space-y-4 pt-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search all students by name or ID..." 
                className="pl-9 bg-card border-border/50"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
              />
            </div>

            <div className="space-y-3">
              {filteredAllStudents.map(student => (
                <Card key={student.id} className="border-border/50">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <div className="font-medium flex items-center gap-2">
                        {student.name}
                        {student.grade && <Badge variant="secondary" className="text-[10px] h-4">{student.grade}</Badge>}
                      </div>
                      <div className="text-xs text-muted-foreground font-mono mt-1">ID: {student.id}</div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="font-bold text-primary font-mono">{student.current_tokens}</div>
                        <div className="text-[10px] text-muted-foreground uppercase">Tokens</div>
                      </div>
                      <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => setConfirmDeleteStudent(student.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {filteredAllStudents.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">No students found.</div>
              )}
            </div>
            
            <div className="fixed bottom-24 right-4 z-10">
              <Button size="icon" className="w-14 h-14 rounded-full shadow-lg" onClick={() => setShowAddStudent(true)}>
                <UserPlus className="w-6 h-6" />
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="booth" className="space-y-4 pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">KDECO Booth Admins</p>
                <p className="text-xs text-muted-foreground">They access the booth to redeem student tokens</p>
              </div>
              <Button size="sm" onClick={() => { setShowAddBooth(true); setErrors({}); }}>
                <UserPlus className="w-4 h-4 mr-1" /> Add
              </Button>
            </div>

            <div className="space-y-3">
              {boothAdmins.length === 0 && (
                <div className="text-center py-10 text-muted-foreground">
                  <ShoppingBag className="w-10 h-10 mx-auto mb-3 text-muted-foreground/30" />
                  <p className="text-sm">No booth admins yet.</p>
                  <p className="text-xs mt-1">Add one to allow booth sign-in.</p>
                </div>
              )}
              {boothAdmins.map((admin) => (
                <Card key={admin.id} className="border-border/50">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center">
                        <ShoppingBag className="w-5 h-5 text-amber-500" />
                      </div>
                      <div>
                        <div className="font-medium">{admin.name}</div>
                        <div className="text-xs text-muted-foreground">@{admin.username}</div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => setConfirmDeleteBooth(admin.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Add Student Dialog */}
      <Dialog open={showAddStudent} onOpenChange={setShowAddStudent}>
        <DialogContent className="max-w-[380px] w-[95%] bg-background border-border">
          <DialogHeader>
            <DialogTitle>Add New Disciple</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="s-name">Full Name</Label>
              <Input
                id="s-name"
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
                type="email"
                placeholder="parent@email.com"
                value={studentForm.parent_email}
                onChange={(e) => setStudentForm({ ...studentForm, parent_email: e.target.value })}
              />
              {errors.parent_email && <p className="text-xs text-destructive">{errors.parent_email}</p>}
            </div>
            <div className="space-y-2">
              <Label>Assigned Class</Label>
              <Select value={studentForm.grade} onValueChange={(val) => setStudentForm({ ...studentForm, grade: val as Grade })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Class" />
                </SelectTrigger>
                <SelectContent>
                  {GRADES.map(g => (
                    <SelectItem key={g} value={g}>{GRADE_LABELS[g]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.grade && <p className="text-xs text-destructive">{errors.grade}</p>}
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowAddStudent(false)}>Cancel</Button>
              <Button className="flex-1" onClick={handleAddStudent}>Add Disciple</Button>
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
            <div className="space-y-2">
              <Label>Assigned Role / Class</Label>
              <Select value={leaderForm.assignedGrade} onValueChange={(val) => setLeaderForm({ ...leaderForm, assignedGrade: val as any })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN" className="font-bold text-primary">Admin - Full Access</SelectItem>
                  {GRADES.map(g => (
                    <SelectItem key={g} value={g}>{GRADE_LABELS[g]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.assignedGrade && <p className="text-xs text-destructive">{errors.assignedGrade}</p>}
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowAddLeader(false)}>Cancel</Button>
              <Button className="flex-1" onClick={handleAddLeader}>Create Account</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!confirmDeleteStudent} onOpenChange={(open) => !open && setConfirmDeleteStudent(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Disciple?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this disciple? This action cannot be undone and will delete their token balance.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteStudent} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Remove Disciple
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!confirmDeleteLeader} onOpenChange={(open) => !open && setConfirmDeleteLeader(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Leader?</AlertDialogTitle>
            <AlertDialogDescription>
              {(() => {
                const leader = leaders.find(l => l.id === confirmDeleteLeader);
                return leader ? `Remove "${leader.name}" (@${leader.username})? They will no longer be able to sign in.` : "Remove this leader account?";
              })()}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteLeader}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-remove-leader"
            >
              Remove Leader
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Add Booth Admin Dialog */}
      <Dialog open={showAddBooth} onOpenChange={setShowAddBooth}>
        <DialogContent className="max-w-[380px] w-[95%] bg-background border-border">
          <DialogHeader>
            <DialogTitle>Add Booth Admin</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="b-name">Full Name</Label>
              <Input
                id="b-name"
                placeholder="e.g. Brother Mike"
                value={boothForm.name}
                onChange={(e) => setBoothForm({ ...boothForm, name: e.target.value })}
              />
              {errors.bname && <p className="text-xs text-destructive">{errors.bname}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="b-username">Username</Label>
              <Input
                id="b-username"
                placeholder="e.g. mike_booth"
                value={boothForm.username}
                onChange={(e) => setBoothForm({ ...boothForm, username: e.target.value })}
              />
              {errors.busername && <p className="text-xs text-destructive">{errors.busername}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="b-password">Password</Label>
              <div className="relative">
                <Input
                  id="b-password"
                  type={showBoothPassword ? "text" : "password"}
                  placeholder="Min 4 characters"
                  value={boothForm.password}
                  onChange={(e) => setBoothForm({ ...boothForm, password: e.target.value })}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowBoothPassword(!showBoothPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showBoothPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.bpassword && <p className="text-xs text-destructive">{errors.bpassword}</p>}
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowAddBooth(false)}>Cancel</Button>
              <Button className="flex-1" onClick={handleAddBoothAdmin}>Create Account</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Booth Admin Confirmation */}
      <AlertDialog open={!!confirmDeleteBooth} onOpenChange={(open) => !open && setConfirmDeleteBooth(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Booth Admin?</AlertDialogTitle>
            <AlertDialogDescription>
              {(() => {
                const admin = boothAdmins.find(b => b.id === confirmDeleteBooth);
                return admin ? `Remove "${admin.name}" (@${admin.username})? They will lose booth access.` : "Remove this booth admin?";
              })()}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteBoothAdmin}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove Booth Admin
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </Layout>
  );
}