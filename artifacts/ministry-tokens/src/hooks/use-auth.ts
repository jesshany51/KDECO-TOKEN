import { useSession, hardcodedLeaders, useStudentsStore } from "@/lib/store";

export function useAuth() {
  const [session, setSession] = useSession();
  const [students] = useStudentsStore();

  const loginLeader = (username: string, pass: string) => {
    const leader = hardcodedLeaders.find((l) => l.username === username && l.password === pass);
    if (leader) {
      setSession({ role: "leader", leaderId: leader.id, leaderName: leader.name });
      return true;
    }
    return false;
  };

  const loginStudent = (studentQuery: string) => {
    const q = studentQuery.toLowerCase().trim();
    const student = students.find((s) => s.id.toLowerCase() === q || s.name.toLowerCase() === q);
    if (student) {
      setSession({ role: "student", studentId: student.id });
      return true;
    }
    return false;
  };

  const logout = () => {
    setSession({ role: null });
  };

  return { session, loginLeader, loginStudent, logout };
}
