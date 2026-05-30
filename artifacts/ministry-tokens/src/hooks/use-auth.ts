import { useSession, useLeadersStore, useStudentsStore } from "@/lib/store";

export function useAuth() {
  const [session, setSession] = useSession();
  const [leaders] = useLeadersStore();
  const [students] = useStudentsStore();

  const loginLeader = (username: string, pass: string) => {
    const leader = (leaders || []).find((l) => l.username === username && l.password === pass);
    if (leader) {
      setSession({ role: "leader", leaderId: leader.id, leaderName: leader.name });
      return true;
    }
    return false;
  };

  const loginStudent = (studentQuery: string) => {
    const q = studentQuery.toLowerCase().trim();
    const student = (students || []).find(
      (s) => s.id.toLowerCase() === q || s.name.toLowerCase() === q
    );
    if (student) {
      setSession({ role: "student", studentId: student.id });
      return true;
    }
    return false;
  };

  const logout = () => {
    setSession({ role: null });
  };

  const isAdmin = session?.role === "leader" && !!(leaders || []).find(
    (l) => l.id === session.leaderId && l.isAdmin
  );

  const assignedGrade = isAdmin ? undefined : (leaders || []).find(l => l.id === session?.leaderId)?.assignedGrade;

  return { session, loginLeader, loginStudent, logout, isAdmin, assignedGrade };
}
