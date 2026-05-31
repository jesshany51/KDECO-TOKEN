import { useQuery } from "@tanstack/react-query";
import { getTransactions } from "@/lib/api";

export function useTransactions() {
  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ["transactions"],
    queryFn: () => getTransactions(),
  });

  const getStudentTransactions = (studentId: string) => {
    return transactions
      .filter((t) => t.student_id === studentId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  };

  return { transactions, isLoading, getStudentTransactions };
}
