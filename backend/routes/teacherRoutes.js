import express from 'express';
import {
  getTeacherClassesAndSubjects,
  getStudentsForAttendance,
  markAttendance,
  updateAttendanceRecord,
  getAttendanceHistory,
} from '../controllers/teacherController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { markAttendanceSchema } from '../utils/validations.js';

const router = express.Router();

router.use(protect);
router.use(authorize('Teacher'));

router.get('/classes-subjects', getTeacherClassesAndSubjects);
router.get('/students', getStudentsForAttendance);
router.post('/attendance', validate(markAttendanceSchema), markAttendance);
router.put('/attendance/:id', updateAttendanceRecord);
router.get('/attendance-history', getAttendanceHistory);

export default router;
