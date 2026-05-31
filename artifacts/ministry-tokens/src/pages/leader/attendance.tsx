import { useState } from "react";
import { Layout } from "@/components/layout";
import { useStudents } from "@/hooks/use-students";
import { useAuth } from "@/hooks/use-auth";
import { useAttendance } from "@/hooks/use-attendance";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, X, ShieldAlert, Calendar as CalendarIcon } from "lucide-react";
import { GRADE_LABELS, Grade } from "@/lib/store";
import { format, parseISO } from "date-fns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";

export default function AttendancePage() {
  const { students } = useStudents();
  const { session, isAdmin, assignedGrade } = useAuth();
  const { getAttendanceForDate, markAttendance, getAttendanceSummary } = useAttendance();

  const [date, setDate] = useState<Date>(new Date());
  const dateStr = format(date, "yyyy-MM-dd");

  const viewableStudents = isAdmin ? students : students?.filter(s => s.grade === assignedGrade) || [];
  
  const todaysAttendance = getAttendanceForDate(dateStr);

  const handleMarkAttendance = async (studentId: string, present: boolean) => {
    if (!session?.leaderName) return;
    await markAttendance({ studentId, date: dateStr, present, recordedBy: session.leaderName });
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
          <img src="/images/photo-prayer.jpg" alt="KDEC Prayer" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/60 to-transparent" />
          <div className="absolute bottom-3 left-4">
            <h1 className="text-xl font-extrabold text-foreground leading-tight">Attendance</h1>
            <p className="text-xs text-muted-foreground font-medium">
              {isAdmin ? "All Classes (Admin)" : (assignedGrade ? GRADE_LABELS[assignedGrade as Grade] : "No Class")}
            </p>
          </div>
        </div>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-full justify-start text-left font-normal bg-card border-border/50 hover:border-primary/30">
              <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
              {date ? format(date, "PPP") : <span>Pick a date</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={date}
              onSelect={(d) => d && setDate(d)}
              initialFocus
            />
          </PopoverContent>
        </Popover>

        <div className="space-y-3">
          {viewableStudents.map(student => {
            const record = todaysAttendance.find(r => r.student_id === student.id);
            const summary = getAttendanceSummary(student.id);

            return (
              <Card key={student.id} className="border-border/50 hover:border-primary/20 transition-colors">
                <CardContent className="p-4 flex flex-col gap-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-bold">{student.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {summary.presentDays}/{summary.totalDays} Days Present
                      </div>
                      {record && (
                        <div className="text-[10px] text-muted-foreground mt-1">
                          Recorded by {record.recorded_by}
                        </div>
                      )}
                    </div>
                    {record ? (
                      <Badge variant={record.present ? "default" : "destructive"} className={record.present ? "bg-accent/20 text-accent border-accent/30 font-bold" : ""}>
                        {record.present ? "Present" : "Absent"}
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-muted-foreground">Pending</Badge>
                    )}
                  </div>

                  <div className="flex gap-2 mt-2">
                    <Button 
                      size="sm" 
                      variant={record?.present === true ? "default" : "outline"} 
                      className={`flex-1 ${record?.present === true ? "bg-accent hover:bg-accent/90 text-accent-foreground font-bold" : "border-border/50 hover:border-primary/30"}`}
                      onClick={() => handleMarkAttendance(student.id, true)}
                    >
                      <Check className="w-4 h-4 mr-2" /> Present
                    </Button>
                    <Button 
                      size="sm" 
                      variant={record?.present === false ? "destructive" : "outline"} 
                      className={`flex-1 ${record?.present === false ? "" : "border-border/50 hover:border-primary/30"}`}
                      onClick={() => handleMarkAttendance(student.id, false)}
                    >
                      <X className="w-4 h-4 mr-2" /> Absent
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          {viewableStudents.length === 0 && (
            <div className="text-center py-10 text-muted-foreground">
              No disciples found in this class.
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
