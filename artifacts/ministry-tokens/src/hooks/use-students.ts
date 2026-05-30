import { useStudentsStore, Student } from "@/lib/store";

export function useStudents() {
  const [students, setStudents] = useStudentsStore();

  const getStudent = (id: string) => students.find(s => s.id === id);

  const updateTokens = (id: string, amount: number) => {
    const newStudents = students.map(s => {
      if (s.id === id) {
        return { ...s, current_tokens: s.current_tokens + amount };
      }
      return s;
    });
    setStudents(newStudents);
  };

  return { students, getStudent, updateTokens };
}
