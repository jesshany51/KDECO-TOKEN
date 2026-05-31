import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShieldAlert, User, ShoppingBag } from "lucide-react";

export default function Login() {
  const { loginLeader, loginStudent, loginBooth } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [role, setRole] = useState<"leader" | "student" | "booth">("leader");

  const [leaderUsername, setLeaderUsername] = useState("");
  const [leaderPassword, setLeaderPassword] = useState("");

  const [studentQuery, setStudentQuery] = useState("");

  const [boothUsername, setBoothUsername] = useState("");
  const [boothPassword, setBoothPassword] = useState("");

  const handleLeaderLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await loginLeader(leaderUsername, leaderPassword);
    if (ok) {
      setLocation("/leader/dashboard");
    } else {
      toast({ title: "Login Failed", description: "Invalid credentials", variant: "destructive" });
    }
  };

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await loginStudent(studentQuery);
    if (ok) {
      setLocation("/student/dashboard");
    } else {
      toast({ title: "Login Failed", description: "Student not found", variant: "destructive" });
    }
  };

  const handleBoothLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await loginBooth(boothUsername, boothPassword);
    if (ok) {
      setLocation("/booth");
    } else {
      toast({ title: "Login Failed", description: "Invalid booth credentials", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-2">
            <div className="bg-white rounded-full p-2 shadow-lg">
              <img src="/kdec-logo.png" alt="KDEC Children's Ministry" className="h-24 w-24 object-contain" />
            </div>
          </div>
          <CardTitle className="text-xl font-bold tracking-tight leading-tight">KDEC Children's Ministry</CardTitle>
          <CardDescription>Sign in to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={role} onValueChange={(v) => setRole(v as any)} className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="leader" className="flex items-center gap-1 text-xs px-1">
                <ShieldAlert className="w-3 h-3 flex-shrink-0" />
                Leader
              </TabsTrigger>
              <TabsTrigger value="student" className="flex items-center gap-1 text-xs px-1">
                <User className="w-3 h-3 flex-shrink-0" />
                Student
              </TabsTrigger>
              <TabsTrigger value="booth" className="flex items-center gap-1 text-xs px-1">
                <ShoppingBag className="w-3 h-3 flex-shrink-0" />
                Booth
              </TabsTrigger>
            </TabsList>

            <TabsContent value="leader">
              <form onSubmit={handleLeaderLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    placeholder="Enter username"
                    value={leaderUsername}
                    onChange={(e) => setLeaderUsername(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter password"
                    value={leaderPassword}
                    onChange={(e) => setLeaderPassword(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full">Sign In as Leader</Button>
                <div className="text-xs text-muted-foreground mt-4 text-center">
                  Demo: Admin / Admin171312
                </div>
              </form>
            </TabsContent>

            <TabsContent value="student">
              <form onSubmit={handleStudentLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="studentId">Student ID or Name</Label>
                  <Input
                    id="studentId"
                    placeholder="Enter ID or Name"
                    value={studentQuery}
                    onChange={(e) => setStudentQuery(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full">Sign In as Student</Button>
                <div className="text-xs text-muted-foreground mt-4 text-center">
                  Demo: John Wasfy
                </div>
              </form>
            </TabsContent>

            <TabsContent value="booth">
              <form onSubmit={handleBoothLogin} className="space-y-4">
                <div className="text-center mb-2">
                  <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs px-3 py-1.5 rounded-full font-medium">
                    <ShoppingBag className="w-3 h-3" />
                    KDECO Booth Admin
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="booth-username">Username</Label>
                  <Input
                    id="booth-username"
                    placeholder="Enter booth username"
                    value={boothUsername}
                    onChange={(e) => setBoothUsername(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="booth-password">Password</Label>
                  <Input
                    id="booth-password"
                    type="password"
                    placeholder="Enter password"
                    value={boothPassword}
                    onChange={(e) => setBoothPassword(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full">Sign In to Booth</Button>
                <div className="text-xs text-muted-foreground mt-2 text-center">
                  Booth accounts are created by the Admin
                </div>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
