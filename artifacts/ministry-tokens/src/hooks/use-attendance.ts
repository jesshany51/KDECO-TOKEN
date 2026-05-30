import { useAttendanceStore, AttendanceRecord } from "@/lib/store";

export function useAttendance() {
  const [attendance, setAttendance] = useAttendanceStore();

  const records = attendance || [];

  const getAttendanceForDate = (date: string) => {
    return records.filter(r => r.date === date);
  };

  const getStudentAttendance = (studentId: string) => {
    return records.filter(r => r.student_id === studentId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const getTodayAttendance = () => {
    const today = new Date().toISOString().split("T")[0];
    return getAttendanceForDate(today);
  };

  const markAttendance = (studentId: string, date: string, present: boolean, leaderName: string) => {
    const existingIndex = records.findIndex(r => r.student_id === studentId && r.date === date);
    
    if (existingIndex >= 0) {
      const newRecords = [...records];
      newRecords[existingIndex] = {
        ...newRecords[existingIndex],
        present,
        recorded_by: leaderName,
        timestamp: new Date().toISOString(),
      };
      setAttendance(newRecords);
    } else {
      const newRecord: AttendanceRecord = {
        id: "att_" + Math.random().toString(36).substring(2, 9),
        student_id: studentId,
        date,
        present,
        recorded_by: leaderName,
        timestamp: new Date().toISOString(),
      };
      setAttendance([...records, newRecord]);
    }
  };

  const getAttendanceSummary = (studentId: string) => {
    const studentRecords = getStudentAttendance(studentId);
    const totalDays = studentRecords.length;
    const presentDays = studentRecords.filter(r => r.present).length;
    return {
      totalDays,
      presentDays,
      absentDays: totalDays - presentDays
    };
  };

  return {
    records,
    getAttendanceForDate,
    getStudentAttendance,
    getTodayAttendance,
    markAttendance,
    getAttendanceSummary
  };
}
