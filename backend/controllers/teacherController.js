import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Attendance from '../models/Attendance.js';
import Class from '../models/Class.js';
import Subject from '../models/Subject.js';

// Get classes and subjects assigned to the logged-in teacher
export const getTeacherClassesAndSubjects = async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user.id })
      .populate('subjects', 'name code class');

    if (!teacher) {
      return res.status(404).json({ success: false, message: 'Teacher profile not found' });
    }

    // Populate the classes associated with the subjects
    const subjectsWithClass = await Promise.all(
      teacher.subjects.map(async (subj) => {
        const cls = await Class.findById(subj.class).select('name sections');
        return {
          id: subj._id,
          name: subj.name,
          code: subj.code,
          classId: subj.class,
          className: cls ? cls.name : 'Unknown Class',
          sections: cls ? cls.sections : [],
        };
      })
    );

    res.status(200).json({ success: true, data: subjectsWithClass });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get students list for attendance by class and section
export const getStudentsForAttendance = async (req, res) => {
  const { classId, section } = req.query;

  if (!classId) {
    return res.status(400).json({ success: false, message: 'Class ID is required' });
  }

  try {
    const query = { class: classId };
    if (section) {
      query.section = section;
    }

    const students = await Student.find(query)
      .populate('user', 'name email profilePicture')
      .sort({ studentId: 1 });

    res.status(200).json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Bulk mark attendance
export const markAttendance = async (req, res) => {
  const { date, class: classId, subject, records } = req.body;

  try {
    // Normalise date to exclude time component
    const normalizedDate = new Date(date);
    normalizedDate.setUTCHours(0, 0, 0, 0);

    const bulkOperations = records.map((record) => ({
      updateOne: {
        filter: {
          date: normalizedDate,
          student: record.student,
          subject: subject,
        },
        update: {
          $set: {
            class: classId,
            status: record.status,
            markedBy: req.user.id,
          },
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(bulkOperations);

    res.status(200).json({
      success: true,
      message: `Attendance marked successfully for ${records.length} students`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update attendance record for a single student
export const updateAttendanceRecord = async (req, res) => {
  const { id } = req.params; // attendance record ID
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ success: false, message: 'Status is required' });
  }

  try {
    const record = await Attendance.findById(id);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Attendance record not found' });
    }

    record.status = status;
    record.markedBy = req.user.id;
    await record.save();

    res.status(200).json({ success: true, message: 'Attendance record updated successfully', data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// View attendance history (filterable)
export const getAttendanceHistory = async (req, res) => {
  const { date, classId, subjectId, section } = req.query;

  try {
    let query = {};

    if (date) {
      const normalizedDate = new Date(date);
      normalizedDate.setUTCHours(0, 0, 0, 0);
      query.date = normalizedDate;
    }

    if (classId) query.class = classId;
    if (subjectId) query.subject = subjectId;

    let attendanceRecords = await Attendance.find(query)
      .populate({
        path: 'student',
        populate: { path: 'user', select: 'name email' },
      })
      .populate('subject', 'name code')
      .populate('class', 'name')
      .sort({ date: -1 });

    // Filter by section if specified (requires checking nested student.section)
    if (section) {
      attendanceRecords = attendanceRecords.filter(
        (rec) => rec.student && rec.student.section === section
      );
    }

    res.status(200).json({ success: true, data: attendanceRecords });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
