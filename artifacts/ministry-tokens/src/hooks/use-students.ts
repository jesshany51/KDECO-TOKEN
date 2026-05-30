import { useStudentsStore, Student } from "@/lib/store";

export function useStudents() {
  const [students, setStudents] = useStudentsStore();

  const getStudent = (id: string) => (students || []).find((s) => s.id === id);

  const updateTokens = (id: string, amount: number) => {
    const updated = (students || []).map((s) =>
      s.id === id ? { ...s, current_tokens: s.current_tokens + amount } : s
    );
    setStudents(updated);
  };

  const removeStudent = (id: string) => {
    setStudents((students || []).filter(s => s.id !== id));
  };

  const addStudent = (data: Omit<Student, "id" | "registration_date">) => {
    const newStudent: Student = {
      ...data,
      id: "s_" + Math.random().toString(36).substring(2, 9),
      registration_date: new Date().toISOString(),
    };
    setStudents([...(students || []), newStudent]);
    return newStudent;
  };

  return { students: students || [], getStudent, updateTokens, removeStudent, addStudent };
}
