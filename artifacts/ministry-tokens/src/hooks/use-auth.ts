import { useSession } from "@/lib/store";
import { useQueryClient } from "@tanstack/react-query";
import { loginLeader as apiLoginLeader, loginStudent as apiLoginStudent, loginBooth as apiLoginBooth } from "@/lib/api";
import { useLeaders } from "./use-leaders";

export function useAuth() {
  const [session, setSession] = useSession();
  const queryClient = useQueryClient();
  const { leaders } = useLeaders();

  const loginLeader = async (username: string, pass: string) => {
    try {
      const data = await apiLoginLeader(username, pass);
      setSession({
        role: "leader",
        leaderId: data.leaderId,
        leaderName: data.leaderName,
      });
      queryClient.invalidateQueries({ queryKey: ["leaders"] });
      return true;
    } catch {
      return false;
    }
  };

  const loginStudent = async (studentQuery: string) => {
    try {
      const data = await apiLoginStudent(studentQuery);
      setSession({
        role: "student",
        studentId: data.studentId,
      });
      return true;
    } catch {
      return false;
    }
  };

  const loginBooth = async (username: string, pass: string) => {
    try {
      const data = await apiLoginBooth(username, pass);
      setSession({
        role: "booth",
        boothAdminId: data.boothAdminId,
        boothAdminName: data.boothAdminName,
      });
      return true;
    } catch {
      return false;
    }
  };

  const logout = () => {
    setSession({ role: null });
  };

  const me = leaders.find((l) => l.id === session?.leaderId);
  const isAdmin = session?.role === "leader" && !!me?.isAdmin;
  const isBooth = session?.role === "booth";
  const assignedGrade = isAdmin ? undefined : me?.assignedGrade;

  return { session, loginLeader, loginStudent, loginBooth, logout, isAdmin, isBooth, assignedGrade };
}
