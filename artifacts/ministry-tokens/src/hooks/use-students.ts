import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getStudents, createStudent, deleteStudent, updateTokens } from "@/lib/api";

export function useStudents() {
  const queryClient = useQueryClient();

  const { data: students = [], isLoading } = useQuery({
    queryKey: ["students"],
    queryFn: getStudents,
  });

  const addStudent = useMutation({
    mutationFn: createStudent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["students"] }),
  });

  const removeStudent = useMutation({
    mutationFn: deleteStudent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["students"] }),
  });

  const adjustTokens = useMutation({
    mutationFn: ({ id, amount, reason, leaderName }: { id: string; amount: number; reason: string; leaderName: string }) =>
      updateTokens(id, amount, reason, leaderName),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });

  const getStudent = (id: string) => students.find((s) => s.id === id);

  return {
    students,
    isLoading,
    getStudent,
    addStudent: addStudent.mutateAsync,
    removeStudent: removeStudent.mutateAsync,
    updateTokens: adjustTokens.mutateAsync,
  };
}
