import { useTransactionsStore, Transaction } from "@/lib/store";

export function useTransactions() {
  const [transactions, setTransactions] = useTransactionsStore();

  const addTransaction = (txn: Omit<Transaction, "id" | "timestamp">) => {
    const newTxn: Transaction = {
      ...txn,
      id: Math.random().toString(36).substring(7),
      timestamp: new Date().toISOString()
    };
    setTransactions([newTxn, ...transactions]);
    return newTxn;
  };

  const getStudentTransactions = (studentId: string) => {
    return transactions.filter(t => t.student_id === studentId).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  };

  return { transactions, addTransaction, getStudentTransactions };
}
