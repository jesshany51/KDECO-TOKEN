import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getBoothAdmins, createBoothAdmin, deleteBoothAdmin } from "@/lib/api";

export function useBoothAdmins() {
  const queryClient = useQueryClient();

  const { data: boothAdmins = [], isLoading } = useQuery({
    queryKey: ["booth-admins"],
    queryFn: getBoothAdmins,
  });

  const addBoothAdmin = useMutation({
    mutationFn: createBoothAdmin,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["booth-admins"] }),
  });

  const removeBoothAdmin = useMutation({
    mutationFn: deleteBoothAdmin,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["booth-admins"] }),
  });

  const usernameExists = (username: string, excludeId?: string) =>
    boothAdmins.some((b) => b.username.toLowerCase() === username.toLowerCase() && b.id !== excludeId);

  return {
    boothAdmins,
    isLoading,
    addBoothAdmin: addBoothAdmin.mutateAsync,
    removeBoothAdmin: removeBoothAdmin.mutateAsync,
    usernameExists,
  };
}
