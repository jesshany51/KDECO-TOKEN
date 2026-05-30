import { useState, useEffect } from "react";

export type Grade = "KG1" | "KG2" | "G1A" | "G1B" | "G2A" | "G2B" | "G3A" | "G3B" | "G4A" | "G4B" | "G5A" | "G5B" | "G6A" | "G6B";

export const GRADES: Grade[] = ["KG1", "KG2", "G1A", "G1B", "G2A", "G2B", "G3A", "G3B", "G4A", "G4B", "G5A", "G5B", "G6A", "G6B"];

export const GRADE_LABELS: Record<Grade, string> = {
  KG1: "Kindergarten 1", KG2: "Kindergarten 2",
  G1A: "Grade 1 - A", G1B: "Grade 1 - B",
  G2A: "Grade 2 - A", G2B: "Grade 2 - B",
  G3A: "Grade 3 - A", G3B: "Grade 3 - B",
  G4A: "Grade 4 - A", G4B: "Grade 4 - B",
  G5A: "Grade 5 - A", G5B: "Grade 5 - B",
  G6A: "Grade 6 - A", G6B: "Grade 6 - B",
};

export interface AttendanceRecord {
  id: string;
  student_id: string;
  date: string; // "YYYY-MM-DD"
  present: boolean;
  recorded_by: string; // leader name
  timestamp: string; // ISO datetime
}

export interface Student {
  id: string;
  name: string;
  current_tokens: number;
  registration_date: string;
  parent_email: string;
  grade: Grade;
}

export interface Transaction {
  id: string;
  student_id: string;
  amount: number;
  reason: string;
  timestamp: string;
  leader_name: string;
}

export interface Leader {
  id: string;
  name: string;
  username: string;
  password: string;
  isAdmin?: boolean;
  assignedGrade?: Grade;
}

export interface Session {
  role: "leader" | "student" | null;
  leaderId?: string;
  studentId?: string;
  leaderName?: string;
}

const STUDENTS_KEY = "ministry_students";
const TRANSACTIONS_KEY = "ministry_transactions";
const SESSION_KEY = "ministry_session";
const LEADERS_KEY = "ministry_leaders";
const ATTENDANCE_KEY = "ministry_attendance";

const seedLeaders: Leader[] = [
  { id: "leader1", name: "Pastor James", username: "james", password: "pastor123", assignedGrade: "G1A" },
  { id: "leader2", name: "Sister Mary", username: "mary", password: "grace456", assignedGrade: "G2A" },
  { id: "leader3", name: "Admin", username: "Admin17", password: "171312", isAdmin: true },
];

const seedStudents: Student[] = [
  { id: "s1", name: "Noah Carter", current_tokens: 350, registration_date: new Date().toISOString(), parent_email: "p1@example.com", grade: "G1A" },
  { id: "s2", name: "Emma Smith", current_tokens: 45, registration_date: new Date().toISOString(), parent_email: "p2@example.com", grade: "G2A" },
  { id: "s3", name: "Liam Johnson", current_tokens: 120, registration_date: new Date().toISOString(), parent_email: "p3@example.com", grade: "KG1" },
  { id: "s4", name: "Olivia Davis", current_tokens: 500, registration_date: new Date().toISOString(), parent_email: "p4@example.com", grade: "G3A" },
  { id: "s5", name: "Elijah Wilson", current_tokens: 10, registration_date: new Date().toISOString(), parent_email: "p5@example.com", grade: "G1A" },
  { id: "s6", name: "Ava Taylor", current_tokens: 210, registration_date: new Date().toISOString(), parent_email: "p6@example.com", grade: "G2A" },
];

const seedTransactions: Transaction[] = [
  { id: "t1", student_id: "s1", amount: 10, reason: "Bible Verse Memory", timestamp: new Date(Date.now() - 1000000).toISOString(), leader_name: "Pastor James" },
  { id: "t2", student_id: "s2", amount: -5, reason: "Bought Sticker Pack", timestamp: new Date(Date.now() - 2000000).toISOString(), leader_name: "Sister Mary" },
  { id: "t3", student_id: "s3", amount: 5, reason: "Helped Clean Up", timestamp: new Date(Date.now() - 3000000).toISOString(), leader_name: "Pastor James" },
];

const TEST_STUDENT: Student = {
  id: "test1",
  name: "Test Student",
  current_tokens: 100,
  registration_date: new Date().toISOString(),
  parent_email: "test@example.com",
  grade: "G4A",
};

export function initStore() {
  if (!localStorage.getItem(STUDENTS_KEY)) {
    localStorage.setItem(STUDENTS_KEY, JSON.stringify(seedStudents));
  }
  if (!localStorage.getItem(TRANSACTIONS_KEY)) {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(seedTransactions));
  }
  if (!localStorage.getItem(SESSION_KEY)) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ role: null }));
  }
  if (!localStorage.getItem(ATTENDANCE_KEY)) {
    localStorage.setItem(ATTENDANCE_KEY, JSON.stringify([]));
  }
  // Seed leaders into LocalStorage if not present
  if (!localStorage.getItem(LEADERS_KEY)) {
    localStorage.setItem(LEADERS_KEY, JSON.stringify(seedLeaders));
  } else {
    // Always ensure seed leaders exist (e.g. Admin17 always present)
    const existingLeaders: Leader[] = JSON.parse(localStorage.getItem(LEADERS_KEY) || "[]");
    let changed = false;
    for (const seed of seedLeaders) {
      if (!existingLeaders.find((l) => l.id === seed.id)) {
        existingLeaders.push(seed);
        changed = true;
      }
    }
    if (changed) localStorage.setItem(LEADERS_KEY, JSON.stringify(existingLeaders));
  }
  
  // Ensure existing students have grades and TEST_STUDENT exists
  const existing: Student[] = JSON.parse(localStorage.getItem(STUDENTS_KEY) || "[]");
  let studentsChanged = false;
  const migratedStudents = existing.map(s => {
    if (!s.grade) {
      studentsChanged = true;
      return { ...s, grade: "G1A" as Grade };
    }
    return s;
  });
  if (!migratedStudents.find((s) => s.id === TEST_STUDENT.id)) {
    migratedStudents.push(TEST_STUDENT);
    studentsChanged = true;
  }
  if (studentsChanged) {
    localStorage.setItem(STUDENTS_KEY, JSON.stringify(migratedStudents));
  }
}

export function useStore<T>(key: string): [T, (val: T) => void] {
  const [val, setVal] = useState<T>(() => {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  });

  const setItem = (newVal: T) => {
    localStorage.setItem(key, JSON.stringify(newVal));
    setVal(newVal);
    // Dispatch event so other components can sync
    window.dispatchEvent(new Event("local-storage"));
  };

  useEffect(() => {
    const handleStorageChange = () => {
      const item = localStorage.getItem(key);
      if (item) setVal(JSON.parse(item));
    };
    window.addEventListener("local-storage", handleStorageChange);
    return () => window.removeEventListener("local-storage", handleStorageChange);
  }, [key]);

  return [val, setItem];
}

export function useSession() {
  return useStore<Session>(SESSION_KEY);
}

export function useStudentsStore() {
  return useStore<Student[]>(STUDENTS_KEY);
}

export function useTransactionsStore() {
  return useStore<Transaction[]>(TRANSACTIONS_KEY);
}

export function useLeadersStore() {
  return useStore<Leader[]>(LEADERS_KEY);
}

export function useAttendanceStore() {
  return useStore<AttendanceRecord[]>(ATTENDANCE_KEY);
}

