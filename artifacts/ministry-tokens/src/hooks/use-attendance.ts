import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAttendance, markAttendance } from "@/lib/api";

export function useAttendance() {
  const queryClient = useQueryClient();

  const { data: records = [], isLoading } = useQuery({
    queryKey: ["attendance"],
    queryFn: () => getAttendance(),
  });

  const { mutateAsync: markAttendanceMut } = useMutation({
    mutationFn: markAttendance,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["attendance"] }),
  });

  const getAttendanceForDate = (date: string) => records.filter((r) => r.date === date);

  const getStudentAttendance = (studentId: string) => {
    return records
      .filter((r) => r.student_id === studentId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const getTodayAttendance = () => {
    const today = new Date().toISOString().split("T")[0];
    return getAttendanceForDate(today);
  };

  const getAttendanceSummary = (studentId: string) => {
    const studentRecords = getStudentAttendance(studentId);
    const totalDays = studentRecords.length;
    const presentDays = studentRecords.filter((r) => r.present).length;
    return { totalDays, presentDays, absentDays: totalDays - presentDays };
  };

  return {
    records,
    isLoading,
    getAttendanceForDate,
    getStudentAttendance,
    getTodayAttendance,
    markAttendance: markAttendanceMut,
    getAttendanceSummary,
  };
}
