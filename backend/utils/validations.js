import { z } from 'zod';

// Auth validation
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

// Department validation
export const departmentSchema = z.object({
  name: z.string().min(2, 'Department name must be at least 2 characters'),
  code: z.string().min(2, 'Department code must be at least 2 characters'),
});

// Class validation
export const classSchema = z.object({
  name: z.string().min(2, 'Class name must be at least 2 characters'),
  department: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid department ID'),
  sections: z.array(z.string()).nonempty('At least one section must be specified'),
});

// Subject validation
export const subjectSchema = z.object({
  name: z.string().min(2, 'Subject name must be at least 2 characters'),
  code: z.string().min(2, 'Subject code must be at least 2 characters'),
  department: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid department ID'),
  class: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid class ID'),
});

// Student validation
export const studentSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').optional(),
  studentId: z.string().min(3, 'Student ID (Roll Number) is required'),
  class: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid class ID'),
  section: z.string().default('A'),
  department: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid department ID'),
  parentName: z.string().optional(),
  parentContact: z.string().optional(),
});

// Teacher validation
export const teacherSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').optional(),
  teacherId: z.string().min(3, 'Teacher ID is required'),
  department: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid department ID'),
  subjects: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid subject ID')).default([]),
});

// Mark Attendance validation
export const recordItemSchema = z.object({
  student: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid student ID'),
  status: z.enum(['Present', 'Absent', 'Late', 'Excused']),
});

export const markAttendanceSchema = z.object({
  date: z.string().refine((val) => !isNaN(Date.parse(val)), 'Invalid date format'),
  class: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid class ID'),
  subject: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid subject ID'),
  records: z.array(recordItemSchema).nonempty('Attendance records list cannot be empty'),
});

// Timetable Slot validation
const slotItemSchema = z.object({
  startTime: z.string().min(4, 'Start time is required'),
  endTime: z.string().min(4, 'End time is required'),
  subject: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid subject ID'),
  teacher: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid teacher ID'),
  room: z.string().min(1, 'Room number/name is required'),
});

// Timetable validation
export const timetableSchema = z.object({
  class: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid class ID'),
  day: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']),
  slots: z.array(slotItemSchema),
});
