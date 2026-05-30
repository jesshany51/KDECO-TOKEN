import { useBoothAdminsStore, BoothAdmin } from "@/lib/store";

export function useBoothAdmins() {
  const [boothAdmins, setBoothAdmins] = useBoothAdminsStore();

  const addBoothAdmin = (data: Omit<BoothAdmin, "id">) => {
    const newAdmin: BoothAdmin = {
      ...data,
      id: "booth_" + Math.random().toString(36).substring(2, 9),
    };
    setBoothAdmins([...(boothAdmins || []), newAdmin]);
    return newAdmin;
  };

  const removeBoothAdmin = (id: string) => {
    setBoothAdmins((boothAdmins || []).filter((b) => b.id !== id));
  };

  const usernameExists = (username: string, excludeId?: string) =>
    (boothAdmins || []).some(
      (b) => b.username.toLowerCase() === username.toLowerCase() && b.id !== excludeId
    );

  return { boothAdmins: boothAdmins || [], addBoothAdmin, removeBoothAdmin, usernameExists };
}
