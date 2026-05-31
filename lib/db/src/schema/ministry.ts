import { pgTable, text, integer, boolean, timestamp, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

export const leadersTable = pgTable("ministry_leaders", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  isAdmin: boolean("is_admin").default(false),
  assignedGrade: text("assigned_grade"),
});

export const studentsTable = pgTable("ministry_students", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  current_tokens: integer("current_tokens").notNull().default(0),
  registration_date: timestamp("registration_date", { withTimezone: true }).defaultNow(),
  parent_email: text("parent_email"),
  grade: text("grade"),
});

export const transactionsTable = pgTable("ministry_transactions", {
  id: text("id").primaryKey(),
  student_id: text("student_id").notNull().references(() => studentsTable.id),
  amount: integer("amount").notNull(),
  reason: text("reason").notNull(),
  timestamp: timestamp("timestamp", { withTimezone: true }).defaultNow(),
  leader_name: text("leader_name").notNull(),
});

export const attendanceTable = pgTable("ministry_attendance", {
  id: serial("id").primaryKey(),
  student_id: text("student_id").notNull().references(() => studentsTable.id),
  date: text("date").notNull(),
  present: boolean("present").notNull().default(true),
  recorded_by: text("recorded_by").notNull(),
  timestamp: timestamp("timestamp", { withTimezone: true }).defaultNow(),
});

export const boothAdminsTable = pgTable("ministry_booth_admins", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertLeaderSchema = createInsertSchema(leadersTable).omit({ id: true });
export const insertStudentSchema = createInsertSchema(studentsTable).omit({ id: true, registration_date: true });
export const insertTransactionSchema = createInsertSchema(transactionsTable).omit({ id: true, timestamp: true });
export const insertAttendanceSchema = createInsertSchema(attendanceTable).omit({ id: true, timestamp: true });
export const insertBoothAdminSchema = createInsertSchema(boothAdminsTable).omit({ id: true });

export type Leader = typeof leadersTable.$inferSelect;
export type Student = typeof studentsTable.$inferSelect;
export type Transaction = typeof transactionsTable.$inferSelect;
export type AttendanceRecord = typeof attendanceTable.$inferSelect;
export type BoothAdmin = typeof boothAdminsTable.$inferSelect;
