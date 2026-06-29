import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Class from '../models/Class.js';
import Subject from '../models/Subject.js';
import Department from '../models/Department.js';
import Attendance from '../models/Attendance.js';

// ADMIN DASHBOARD
export const getAdminDashboard = async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const totalTeachers = await Teacher.countDocuments();
    const totalSubjects = await Subject.countDocuments();
    const totalClasses = await Class.countDocuments();
    const totalDepartments = await Department.countDocuments();

    // Calculate overall attendance rate
    const totalAttendanceRecords = await Attendance.countDocuments();
    const presentRecords = await Attendance.countDocuments({
      status: { $in: ['Present', 'Late'] },
    });

    const overallRate = totalAttendanceRecords > 0
      ? Math.round((presentRecords / totalAttendanceRecords) * 100)
      : 0;

    // Recent Activity: recent attendance marked
    const recentActivity = await Attendance.find()
      .populate({
        path: 'student',
        populate: { path: 'user', select: 'name' },
      })
      .populate('subject', 'name code')
      .populate('class', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    // Department-wise student counts
    const departmentStats = await Student.aggregate([
      {
        $group: {
          _id: '$department',
          studentCount: { $sum: 1 },
        },
      },
    ]);
    const populatedDeptStats = await Department.populate(departmentStats, {
      path: '_id',
      select: 'name code',
    });

    // Format department stats
    const deptChartData = populatedDeptStats.map((stat) => ({
      name: stat._id ? stat._id.code : 'N/A',
      fullName: stat._id ? stat._id.name : 'Unknown',
      value: stat.studentCount,
    }));

    res.status(200).json({
      success: true,
      stats: {
        students: totalStudents,
        teachers: totalTeachers,
        subjects: totalSubjects,
        classes: totalClasses,
        departments: totalDepartments,
        overallAttendance: overallRate,
      },
      recentActivity,
      deptChartData,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// TEACHER DASHBOARD
export const getTeacherDashboard = async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user.id });
    if (!teacher) {
      return res.status(404).json({ success: false, message: 'Teacher profile not found' });
    }

    const assignedSubjectCount = teacher.subjects.length;

    // Fetch subjects details to get their corresponding classes
    const subjects = await Subject.find({ _id: { $in: teacher.subjects } });
    const classIds = subjects.map((sub) => sub.class);

    // Sum students in those classes
    const classes = await Class.find({ _id: { $in: classIds } });
    const uniqueStudentCount = await Student.countDocuments({
      class: { $in: classIds },
    });

    // Recent marked attendance by this teacher
    const recentAttendance = await Attendance.find({ markedBy: req.user.id })
      .populate({
        path: 'student',
        populate: { path: 'user', select: 'name' },
      })
      .populate('subject', 'name code')
      .populate('class', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    // Attendance rates per subject taught by the teacher
    const subjectAttendanceStats = await Promise.all(
      subjects.map(async (subj) => {
        const total = await Attendance.countDocuments({ subject: subj._id });
        const present = await Attendance.countDocuments({
          subject: subj._id,
          status: { $in: ['Present', 'Late'] },
        });

        const rate = total > 0 ? Math.round((present / total) * 100) : 100;
        return {
          id: subj._id,
          name: subj.name,
          code: subj.code,
          attendanceRate: rate,
        };
      })
    );

    res.status(200).json({
      success: true,
      stats: {
        subjectsCount: assignedSubjectCount,
        studentsCount: uniqueStudentCount,
      },
      recentAttendance,
      subjectStats: subjectAttendanceStats,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// STUDENT DASHBOARD
export const getStudentDashboard = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    // Get all attendance records for this student
    const totalRecords = await Attendance.countDocuments({ student: student._id });
    const presentRecords = await Attendance.countDocuments({ student: student._id, status: 'Present' });
    const lateRecords = await Attendance.countDocuments({ student: student._id, status: 'Late' });
    const absentRecords = await Attendance.countDocuments({ student: student._id, status: 'Absent' });
    const excusedRecords = await Attendance.countDocuments({ student: student._id, status: 'Excused' });

    const attendedCount = presentRecords + lateRecords;
    const overallRate = totalRecords > 0 ? Math.round((attendedCount / totalRecords) * 100) : 0;

    // Get subject-wise attendance details
    const subjects = await Subject.find({ class: student.class });

    const subjectStats = await Promise.all(
      subjects.map(async (subj) => {
        const total = await Attendance.countDocuments({ student: student._id, subject: subj._id });
        const present = await Attendance.countDocuments({ student: student._id, subject: subj._id, status: 'Present' });
        const late = await Attendance.countDocuments({ student: student._id, subject: subj._id, status: 'Late' });
        const absent = await Attendance.countDocuments({ student: student._id, subject: subj._id, status: 'Absent' });
        const excused = await Attendance.countDocuments({ student: student._id, subject: subj._id, status: 'Excused' });

        const attended = present + late;
        const rate = total > 0 ? Math.round((attended / total) * 100) : 0;

        return {
          id: subj._id,
          name: subj.name,
          code: subj.code,
          totalClasses: total,
          attended: attended,
          missed: absent,
          rate: rate,
        };
      })
    );

    // Get calendar data for heatmap / daily views (past 180 days)
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 180);

    const attendanceRecords = await Attendance.find({
      student: student._id,
      date: { $gte: startDate },
    })
      .populate('subject', 'name code')
      .sort({ date: 1 });

    const calendarData = attendanceRecords.map((rec) => ({
      date: rec.date.toISOString().split('T')[0],
      status: rec.status,
      subjectName: rec.subject?.name || 'Subject',
    }));

    res.status(200).json({
      success: true,
      stats: {
        totalClasses: totalRecords,
        attended: attendedCount,
        absent: absentRecords,
        excused: excusedRecords,
        late: lateRecords,
        percentage: overallRate,
      },
      subjectStats,
      calendarData,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
