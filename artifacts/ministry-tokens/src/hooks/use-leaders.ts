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

  const usernameExists = (username: string) =>
    (leaders || []).some((l) => l.username.toLowerCase() === username.toLowerCase());

  return { leaders: leaders || [], addLeader, usernameExists };
}
