import { useState, useEffect } from "react";

export interface Student {
  id: string;
  name: string;
  current_tokens: number;
  registration_date: string;
  parent_email: string;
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

const seedLeaders: Leader[] = [
  { id: "leader1", name: "Pastor James", username: "james", password: "pastor123" },
  { id: "leader2", name: "Sister Mary", username: "mary", password: "grace456" },
  { id: "leader3", name: "Admin", username: "Admin17", password: "171312", isAdmin: true },
];

const seedStudents: Student[] = [
  { id: "s1", name: "Noah Carter", current_tokens: 350, registration_date: new Date().toISOString(), parent_email: "p1@example.com" },
  { id: "s2", name: "Emma Smith", current_tokens: 45, registration_date: new Date().toISOString(), parent_email: "p2@example.com" },
  { id: "s3", name: "Liam Johnson", current_tokens: 120, registration_date: new Date().toISOString(), parent_email: "p3@example.com" },
  { id: "s4", name: "Olivia Davis", current_tokens: 500, registration_date: new Date().toISOString(), parent_email: "p4@example.com" },
  { id: "s5", name: "Elijah Wilson", current_tokens: 10, registration_date: new Date().toISOString(), parent_email: "p5@example.com" },
  { id: "s6", name: "Ava Taylor", current_tokens: 210, registration_date: new Date().toISOString(), parent_email: "p6@example.com" },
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
  // Always ensure the test student exists
  const existing: Student[] = JSON.parse(localStorage.getItem(STUDENTS_KEY) || "[]");
  if (!existing.find((s) => s.id === TEST_STUDENT.id)) {
    localStorage.setItem(STUDENTS_KEY, JSON.stringify([...existing, TEST_STUDENT]));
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
