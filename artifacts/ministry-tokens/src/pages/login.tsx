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
      toast({ title: "Login Failed", description: "Disciple not found", variant: "destructive" });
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
    <div className="min-h-screen w-full relative flex items-center justify-center p-4 overflow-hidden">
      {/* Background images */}
      <div className="absolute inset-0 z-0">
        <img src="/images/photo-group.jpg" alt="" className="w-full h-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/90 to-background" />
      </div>

      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-primary/10 to-transparent z-0" />
      <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-primary/5 to-transparent z-0" />

      <div className="relative z-10 w-full max-w-sm">
        {/* Hero section above card */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/30 rounded-full blur-xl animate-pulse" />
              <div className="relative bg-white rounded-full p-3 shadow-2xl shadow-primary/40">
                <img src="/kdec-logo.png" alt="KDEC Children's Ministry" className="h-28 w-28 object-contain" />
              </div>
            </div>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground leading-tight">
            KDEC Children's Ministry
          </h1>
          <p className="text-sm text-muted-foreground mt-1 font-medium">Disciple Token Rewards</p>
        </div>

        <Card className="w-full bg-card/80 backdrop-blur-md border-border/50 shadow-xl shadow-black/20">
          <CardHeader className="text-center pb-3">
            <CardDescription className="text-muted-foreground">Sign in to your account</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={role} onValueChange={(v) => setRole(v as any)} className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-6 bg-muted/50">
                <TabsTrigger value="leader" className="flex items-center gap-1 text-xs px-1 font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <ShieldAlert className="w-3 h-3 flex-shrink-0" />
                  Leader
                </TabsTrigger>
                <TabsTrigger value="student" className="flex items-center gap-1 text-xs px-1 font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <User className="w-3 h-3 flex-shrink-0" />
                  Disciple
                </TabsTrigger>
                <TabsTrigger value="booth" className="flex items-center gap-1 text-xs px-1 font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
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
                      className="bg-background/50"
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
                      className="bg-background/50"
                    />
                  </div>
                  <Button type="submit" className="w-full font-bold text-primary-foreground">Sign In as Leader</Button>
                </form>
              </TabsContent>

              <TabsContent value="student">
                <form onSubmit={handleStudentLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="studentId">Disciple ID or Name</Label>
                    <Input
                      id="studentId"
                      placeholder="Enter ID or Name"
                      value={studentQuery}
                      onChange={(e) => setStudentQuery(e.target.value)}
                      className="bg-background/50"
                    />
                  </div>
                  <Button type="submit" className="w-full font-bold text-primary-foreground">Sign In as Disciple</Button>
                </form>
              </TabsContent>

              <TabsContent value="booth">
                <form onSubmit={handleBoothLogin} className="space-y-4">
                  <div className="text-center mb-2">
                    <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs px-3 py-1.5 rounded-full font-bold">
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
                      className="bg-background/50"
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
                      className="bg-background/50"
                    />
                  </div>
                  <Button type="submit" className="w-full font-bold text-primary-foreground">Sign In to Booth</Button>
                  <div className="text-xs text-muted-foreground mt-2 text-center">
                    Booth accounts are created by the Admin
                  </div>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Ministry photos strip below */}
        <div className="mt-6 grid grid-cols-3 gap-2">
          <div className="rounded-xl overflow-hidden aspect-square border border-primary/20 shadow-lg shadow-primary/10">
            <img src="/images/photo-kids.jpg" alt="Kids" className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
          </div>
          <div className="rounded-xl overflow-hidden aspect-square border border-primary/20 shadow-lg shadow-primary/10">
            <img src="/images/photo-prayer.jpg" alt="Prayer" className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
          </div>
          <div className="rounded-xl overflow-hidden aspect-square border border-primary/20 shadow-lg shadow-primary/10">
            <img src="/images/photo-group.jpg" alt="Group" className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
          </div>
        </div>
      </div>
    </div>
  );
}
