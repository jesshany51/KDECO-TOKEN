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

export interface BoothAdmin {
  id: string;
  name: string;
  username: string;
  password: string;
}

export interface Session {
  role: "leader" | "student" | "booth" | null;
  leaderId?: string;
  studentId?: string;
  leaderName?: string;
  boothAdminId?: string;
  boothAdminName?: string;
}

const STUDENTS_KEY = "ministry_students";
const TRANSACTIONS_KEY = "ministry_transactions";
const SESSION_KEY = "ministry_session";
const LEADERS_KEY = "ministry_leaders";
const ATTENDANCE_KEY = "ministry_attendance";
const BOOTH_ADMINS_KEY = "ministry_booth_admins";
const VERSION_KEY = "ministry_data_version";
const DATA_VERSION = "v3";

const seedLeaders: Leader[] = [
  { id: "leader_admin", name: "Admin", username: "Admin", password: "Admin171312", isAdmin: true },
  { id: "leader_john", name: "John", username: "john", password: "john123" },
];

const seedStudents: Student[] = [
  {
    id: "John wasfy173",
    name: "John Wasfy",
    current_tokens: 0,
    registration_date: new Date().toISOString(),
    parent_email: "",
    grade: "G1A",
  },
];

export function initStore() {
  // If the stored version doesn't match, wipe everything and re-seed
  if (localStorage.getItem(VERSION_KEY) !== DATA_VERSION) {
    localStorage.removeItem(STUDENTS_KEY);
    localStorage.removeItem(TRANSACTIONS_KEY);
    localStorage.removeItem(LEADERS_KEY);
    localStorage.removeItem(ATTENDANCE_KEY);
    localStorage.removeItem(SESSION_KEY);
    localStorage.setItem(VERSION_KEY, DATA_VERSION);
  }

  if (!localStorage.getItem(LEADERS_KEY)) {
    localStorage.setItem(LEADERS_KEY, JSON.stringify(seedLeaders));
  }
  if (!localStorage.getItem(STUDENTS_KEY)) {
    localStorage.setItem(STUDENTS_KEY, JSON.stringify(seedStudents));
  }
  if (!localStorage.getItem(TRANSACTIONS_KEY)) {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify([]));
  }
  if (!localStorage.getItem(ATTENDANCE_KEY)) {
    localStorage.setItem(ATTENDANCE_KEY, JSON.stringify([]));
  }
  if (!localStorage.getItem(SESSION_KEY)) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ role: null }));
  }
  if (!localStorage.getItem(BOOTH_ADMINS_KEY)) {
    localStorage.setItem(BOOTH_ADMINS_KEY, JSON.stringify([]));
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

export function useBoothAdminsStore() {
  return useStore<BoothAdmin[]>(BOOTH_ADMINS_KEY);
}

