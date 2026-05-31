const API_BASE = `${import.meta.env.BASE_URL}api`.replace(/\/+$/, "");

async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `HTTP ${res.status}`);
  }
  return res.json();
}

// Leaders
export const getLeaders = () => api<Array<{ id: string; name: string; username: string; password: string; isAdmin: boolean | null; assignedGrade: string | null }>>("/ministry/leaders");
export const createLeader = (data: { name: string; username: string; password: string; isAdmin?: boolean; assignedGrade?: string }) => api<{ id: string }>("/ministry/leaders", { method: "POST", body: JSON.stringify(data) });
export const deleteLeader = (id: string) => api<{ success: true }>(`/ministry/leaders/${id}`, { method: "DELETE" });
export const updateLeaderGrade = (id: string, assignedGrade: string | null) => api<{ id: string }>(`/ministry/leaders/${id}/grade`, { method: "PUT", body: JSON.stringify({ assignedGrade }) });

// Students
export const getStudents = () => api<Array<{ id: string; name: string; current_tokens: number; grade: string | null; parent_email: string | null; registration_date: string | null }>>("/ministry/students");
export const createStudent = (data: { id?: string; name: string; grade?: string; parentEmail?: string }) => api<{ id: string }>("/ministry/students", { method: "POST", body: JSON.stringify(data) });
export const deleteStudent = (id: string) => api<{ success: true }>(`/ministry/students/${id}`, { method: "DELETE" });
export const updateTokens = (id: string, amount: number, reason: string, leaderName: string) => api<{ student: { id: string; name: string; current_tokens: number } }>(`/ministry/students/${id}/tokens`, { method: "POST", body: JSON.stringify({ amount, reason, leaderName }) });

// Transactions
export const getTransactions = (studentId?: string) => api<Array<{ id: string; student_id: string; amount: number; reason: string; timestamp: string; leader_name: string }>>(`/ministry/transactions?${studentId ? `student_id=${studentId}` : ""}`);

// Attendance
export const getAttendance = (date?: string, studentId?: string) => api<Array<{ id: number; student_id: string; date: string; present: boolean; recorded_by: string; timestamp: string }>>(`/ministry/attendance?${date ? `date=${date}` : ""}${date && studentId ? "&" : ""}${studentId ? `student_id=${studentId}` : ""}`);
export const markAttendance = (data: { studentId: string; date: string; present: boolean; recordedBy: string }) => api<{ id: number }>("/ministry/attendance", { method: "POST", body: JSON.stringify(data) });

// Booth Admins
export const getBoothAdmins = () => api<Array<{ id: string; name: string; username: string; password: string }>>("/ministry/booth-admins");
export const createBoothAdmin = (data: { name: string; username: string; password: string }) => api<{ id: string }>("/ministry/booth-admins", { method: "POST", body: JSON.stringify(data) });
export const deleteBoothAdmin = (id: string) => api<{ success: true }>(`/ministry/booth-admins/${id}`, { method: "DELETE" });

// Login
export const loginLeader = (username: string, password: string) => api<{ role: string; leaderId: string; leaderName: string; isAdmin: boolean; assignedGrade: string | null }>("/ministry/login/leader", { method: "POST", body: JSON.stringify({ username, password }) });
export const loginStudent = (query: string) => api<{ role: string; studentId: string }>("/ministry/login/student", { method: "POST", body: JSON.stringify({ query }) });
export const loginBooth = (username: string, password: string) => api<{ role: string; boothAdminId: string; boothAdminName: string }>("/ministry/login/booth", { method: "POST", body: JSON.stringify({ username, password }) });

// Seed
export const seedDatabase = () => api<{ success: true }>("/ministry/seed", { method: "POST" });
