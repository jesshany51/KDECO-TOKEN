import { useLeadersStore, Leader } from "@/lib/store";

export function useLeaders() {
  const [leaders, setLeaders] = useLeadersStore();

  const addLeader = (data: Omit<Leader, "id">) => {
    const newLeader: Leader = {
      ...data,
      id: "leader_" + Math.random().toString(36).substring(2, 9),
    };
    setLeaders([...(leaders || []), newLeader]);
    return newLeader;
  };

  const updateLeaderGrade = (leaderId: string, grade: Leader["assignedGrade"]) => {
    setLeaders((leaders || []).map(l => l.id === leaderId ? { ...l, assignedGrade: grade } : l));
  };

  const removeLeader = (leaderId: string) => {
    setLeaders((leaders || []).filter((l) => l.id !== leaderId));
  };

  const usernameExists = (username: string, excludeId?: string) =>
    (leaders || []).some(
      (l) => l.username.toLowerCase() === username.toLowerCase() && l.id !== excludeId
    );

  return { leaders: leaders || [], addLeader, updateLeaderGrade, removeLeader, usernameExists };
}
