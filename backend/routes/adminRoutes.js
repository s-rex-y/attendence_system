import express from 'express';
import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getClasses,
  createClass,
  updateClass,
  deleteClass,
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
  getTeachers,
  createTeacher,
  updateTeacher,
  deleteTeacher,
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  getTimetables,
  createOrUpdateTimetable,
  deleteTimetable,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  departmentSchema,
  classSchema,
  subjectSchema,
  teacherSchema,
  studentSchema,
  timetableSchema,
} from '../utils/validations.js';

const router = express.Router();

// Apply protect & authorize('Admin') to all admin endpoints
router.use(protect);
router.use(authorize('Admin'));

// Departments routes
router.get('/departments', getDepartments);
router.post('/departments', validate(departmentSchema), createDepartment);
router.put('/departments/:id', validate(departmentSchema), updateDepartment);
router.delete('/departments/:id', deleteDepartment);

// Classes routes
router.get('/classes', getClasses);
router.post('/classes', validate(classSchema), createClass);
router.put('/classes/:id', validate(classSchema), updateClass);
router.delete('/classes/:id', deleteClass);

// Subjects routes
router.get('/subjects', getSubjects);
router.post('/subjects', validate(subjectSchema), createSubject);
router.put('/subjects/:id', validate(subjectSchema), updateSubject);
router.delete('/subjects/:id', deleteSubject);

// Teachers routes
router.get('/teachers', getTeachers);
router.post('/teachers', validate(teacherSchema), createTeacher);
router.put('/teachers/:id', validate(teacherSchema), updateTeacher);
router.delete('/teachers/:id', deleteTeacher);

// Students routes
router.get('/students', getStudents);
router.post('/students', validate(studentSchema), createStudent);
router.put('/students/:id', validate(studentSchema), updateStudent);
router.delete('/students/:id', deleteStudent);

// Timetable routes
router.get('/timetables/:classId', getTimetables);
router.post('/timetables', validate(timetableSchema), createOrUpdateTimetable);
router.delete('/timetables/:id', deleteTimetable);

export default router;
