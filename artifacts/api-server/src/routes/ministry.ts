import { Router } from "express";
import { db } from "@workspace/db";
import {
  leadersTable, studentsTable, transactionsTable, attendanceTable, boothAdminsTable,
} from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const router = Router();

// --- LEADERS ---
router.get("/leaders", async (_req, res) => {
  const rows = await db.select().from(leadersTable);
  res.json(rows);
});

router.post("/leaders", async (req, res) => {
  const { name, username, password, isAdmin, assignedGrade } = req.body;
  const id = "leader_" + Math.random().toString(36).substring(2, 9);
  const result = await db.insert(leadersTable).values({
    id, name, username, password, isAdmin: isAdmin ?? false, assignedGrade: assignedGrade || null,
  }).returning();
  res.json(result[0]);
});

router.delete("/leaders/:id", async (req, res) => {
  await db.delete(leadersTable).where(eq(leadersTable.id, req.params.id));
  res.json({ success: true });
});

router.put("/leaders/:id/grade", async (req, res) => {
  const { assignedGrade, grade } = req.body;
  const val = assignedGrade !== undefined ? assignedGrade : grade;
  const result = await db.update(leadersTable).set({ assignedGrade: val || null }).where(eq(leadersTable.id, req.params.id)).returning();
  res.json(result[0]);
});

// --- STUDENTS ---
router.get("/students", async (_req, res) => {
  const rows = await db.select().from(studentsTable);
  res.json(rows);
});

router.post("/students", async (req, res) => {
  const { name, id, grade, parentEmail, parent_email } = req.body;
  const studentId = id || "s_" + Math.random().toString(36).substring(2, 9);
  const result = await db.insert(studentsTable).values({
    id: studentId,
    name,
    grade: grade || null,
    parent_email: (parent_email || parentEmail || null),
  }).returning();
  res.json(result[0]);
});

router.delete("/students/:id", async (req, res) => {
  await db.delete(studentsTable).where(eq(studentsTable.id, req.params.id));
  await db.delete(transactionsTable).where(eq(transactionsTable.student_id, req.params.id));
  await db.delete(attendanceTable).where(eq(attendanceTable.student_id, req.params.id));
  res.json({ success: true });
});

router.post("/students/:id/tokens", async (req, res) => {
  const { amount, reason, leaderName } = req.body;
  const studentId = req.params.id;

  const student = await db.select().from(studentsTable).where(eq(studentsTable.id, studentId)).limit(1);
  if (!student[0]) { res.status(404).json({ error: "Student not found" }); return; }

  const newTokens = student[0].current_tokens + amount;
  if (newTokens < 0) { res.status(400).json({ error: "Not enough tokens" }); return; }

  await db.update(studentsTable).set({ current_tokens: newTokens }).where(eq(studentsTable.id, studentId));

  const txId = "tx_" + Math.random().toString(36).substring(2, 9);
  const tx = await db.insert(transactionsTable).values({
    id: txId, student_id: studentId, amount, reason, leader_name: leaderName,
  }).returning();

  res.json({ student: { ...student[0], current_tokens: newTokens }, transaction: tx[0] });
});

// --- TRANSACTIONS ---
router.get("/transactions", async (req, res) => {
  const { student_id } = req.query;
  let rows;
  if (student_id) {
    rows = await db.select().from(transactionsTable).where(eq(transactionsTable.student_id, student_id as string));
  } else {
    rows = await db.select().from(transactionsTable);
  }
  res.json(rows);
});

// --- ATTENDANCE ---
router.get("/attendance", async (req, res) => {
  const { date, student_id } = req.query;
  let rows;
  if (date && student_id) {
    rows = await db.select().from(attendanceTable).where(
      and(eq(attendanceTable.date, date as string), eq(attendanceTable.student_id, student_id as string))
    );
  } else if (date) {
    rows = await db.select().from(attendanceTable).where(eq(attendanceTable.date, date as string));
  } else {
    rows = await db.select().from(attendanceTable);
  }
  res.json(rows);
});

router.post("/attendance", async (req, res) => {
  const { studentId, date, present, recordedBy } = req.body;
  await db.delete(attendanceTable).where(
    and(eq(attendanceTable.student_id, studentId), eq(attendanceTable.date, date))
  );
  const result = await db.insert(attendanceTable).values({
    student_id: studentId, date, present, recorded_by: recordedBy,
  }).returning();
  res.json(result[0]);
});

// --- BOOTH ADMINS ---
router.get("/booth-admins", async (_req, res) => {
  const rows = await db.select().from(boothAdminsTable);
  res.json(rows);
});

router.post("/booth-admins", async (req, res) => {
  const { name, username, password } = req.body;
  const id = "booth_" + Math.random().toString(36).substring(2, 9);
  const result = await db.insert(boothAdminsTable).values({
    id, name, username, password,
  }).returning();
  res.json(result[0]);
});

router.delete("/booth-admins/:id", async (req, res) => {
  await db.delete(boothAdminsTable).where(eq(boothAdminsTable.id, req.params.id));
  res.json({ success: true });
});

// --- LOGIN ---
router.post("/login/leader", async (req, res) => {
  const { username, password } = req.body;
  const rows = await db.select().from(leadersTable).where(eq(leadersTable.username, username)).limit(1);
  const leader = rows[0];
  if (!leader || leader.password !== password) { res.status(401).json({ error: "Invalid credentials" }); return; }
  res.json({ role: "leader", leaderId: leader.id, leaderName: leader.name, isAdmin: leader.isAdmin, assignedGrade: leader.assignedGrade });
});

router.post("/login/student", async (req, res) => {
  const { query } = req.body;
  const q = query.toLowerCase().trim();
  const rows = await db.select().from(studentsTable);
  const student = rows.find(s => s.id.toLowerCase() === q || s.name.toLowerCase() === q);
  if (!student) { res.status(401).json({ error: "Student not found" }); return; }
  res.json({ role: "student", studentId: student.id });
});

router.post("/login/booth", async (req, res) => {
  const { username, password } = req.body;
  const rows = await db.select().from(boothAdminsTable).where(eq(boothAdminsTable.username, username)).limit(1);
  const admin = rows[0];
  if (!admin || admin.password !== password) { res.status(401).json({ error: "Invalid credentials" }); return; }
  res.json({ role: "booth", boothAdminId: admin.id, boothAdminName: admin.name });
});

// --- SEED ---
router.post("/seed", async (_req, res) => {
  // Seed initial 3 accounts
  const existingLeaders = await db.select().from(leadersTable);
  const existingStudents = await db.select().from(studentsTable);

  if (existingLeaders.length === 0 && existingStudents.length === 0) {
    await db.insert(leadersTable).values({
      id: "leader_admin",
      name: "Admin",
      username: "Admin",
      password: "Admin171312",
      isAdmin: true,
    });
    await db.insert(leadersTable).values({
      id: "leader_john",
      name: "John",
      username: "john",
      password: "john123",
    });
    await db.insert(studentsTable).values({
      id: "John wasfy173",
      name: "John Wasfy",
      current_tokens: 0,
      grade: "G1A",
    });
  }

  res.json({ success: true });
});

export default router;
