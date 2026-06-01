import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getLeaders, createLeader, deleteLeader, updateLeaderGrade } from "@/lib/api";

export function useLeaders() {
  const queryClient = useQueryClient();

  const { data: leaders = [], isLoading } = useQuery({
    queryKey: ["leaders"],
    queryFn: getLeaders,
  });

  const addLeader = useMutation({
    mutationFn: createLeader,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["leaders"] }),
  });

  const removeLeader = useMutation({
    mutationFn: deleteLeader,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["leaders"] }),
  });

  const changeGrade = useMutation({
    mutationFn: ({ id, grade }: { id: string; grade: string | null }) => updateLeaderGrade(id, grade),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["leaders"] }),
  });

  const usernameExists = (username: string, excludeId?: string) =>
    leaders.some((l) => l.username.toLowerCase() === username.toLowerCase() && l.id !== excludeId);

  return {
    leaders,
    isLoading,
    addLeader: addLeader.mutateAsync,
    removeLeader: removeLeader.mutateAsync,
    updateLeaderGrade: changeGrade.mutateAsync,
    usernameExists,
  };
}
