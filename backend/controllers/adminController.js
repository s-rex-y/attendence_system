import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import Class from '../models/Class.js';
import Subject from '../models/Subject.js';
import Department from '../models/Department.js';
import Timetable from '../models/Timetable.js';

// ==========================================
// DEPARTMENT CRUD
// ==========================================
export const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    res.status(200).json({ success: true, data: departments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createDepartment = async (req, res) => {
  const { name, code } = req.body;
  try {
    const existing = await Department.findOne({ code: code.toUpperCase() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Department code already exists' });
    }
    const dept = await Department.create({ name, code: code.toUpperCase() });
    res.status(201).json({ success: true, data: dept });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateDepartment = async (req, res) => {
  const { id } = req.params;
  const { name, code } = req.body;
  try {
    const dept = await Department.findByIdAndUpdate(
      id,
      { name, code: code.toUpperCase() },
      { new: true, runValidators: true }
    );
    if (!dept) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }
    res.status(200).json({ success: true, data: dept });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteDepartment = async (req, res) => {
  const { id } = req.params;
  try {
    const dept = await Department.findByIdAndDelete(id);
    if (!dept) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }
    res.status(200).json({ success: true, message: 'Department deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// CLASS CRUD
// ==========================================
export const getClasses = async (req, res) => {
  try {
    const { department, search } = req.query;
    let query = {};
    if (department) query.department = department;
    if (search) query.name = { $regex: search, $options: 'i' };

    const classes = await Class.find(query)
      .populate('department', 'name code')
      .sort({ name: 1 });
    res.status(200).json({ success: true, data: classes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createClass = async (req, res) => {
  const { name, department, sections } = req.body;
  try {
    const existing = await Class.findOne({ name });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Class name already exists' });
    }
    const classObj = await Class.create({ name, department, sections });
    res.status(201).json({ success: true, data: classObj });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateClass = async (req, res) => {
  const { id } = req.params;
  const { name, department, sections } = req.body;
  try {
    const classObj = await Class.findByIdAndUpdate(
      id,
      { name, department, sections },
      { new: true, runValidators: true }
    );
    if (!classObj) {
      return res.status(404).json({ success: false, message: 'Class not found' });
    }
    res.status(200).json({ success: true, data: classObj });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteClass = async (req, res) => {
  const { id } = req.params;
  try {
    const classObj = await Class.findByIdAndDelete(id);
    if (!classObj) {
      return res.status(404).json({ success: false, message: 'Class not found' });
    }
    res.status(200).json({ success: true, message: 'Class deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// SUBJECT CRUD
// ==========================================
export const getSubjects = async (req, res) => {
  try {
    const { department, classId, search } = req.query;
    let query = {};
    if (department) query.department = department;
    if (classId) query.class = classId;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
      ];
    }

    const subjects = await Subject.find(query)
      .populate('department', 'name code')
      .populate('class', 'name')
      .sort({ code: 1 });
    res.status(200).json({ success: true, data: subjects });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createSubject = async (req, res) => {
  const { name, code, department, class: classId } = req.body;
  try {
    const existing = await Subject.findOne({ code: code.toUpperCase() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Subject code already exists' });
    }
    const subject = await Subject.create({
      name,
      code: code.toUpperCase(),
      department,
      class: classId,
    });
    res.status(201).json({ success: true, data: subject });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSubject = async (req, res) => {
  const { id } = req.params;
  const { name, code, department, class: classId } = req.body;
  try {
    const subject = await Subject.findByIdAndUpdate(
      id,
      { name, code: code.toUpperCase(), department, class: classId },
      { new: true, runValidators: true }
    );
    if (!subject) {
      return res.status(404).json({ success: false, message: 'Subject not found' });
    }
    res.status(200).json({ success: true, data: subject });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteSubject = async (req, res) => {
  const { id } = req.params;
  try {
    const subject = await Subject.findByIdAndDelete(id);
    if (!subject) {
      return res.status(404).json({ success: false, message: 'Subject not found' });
    }
    res.status(200).json({ success: true, message: 'Subject deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// TEACHER CRUD
// ==========================================
export const getTeachers = async (req, res) => {
  try {
    const { department, search, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    let matchQuery = {};
    if (department) matchQuery.department = department;

    // Search query on User name/email
    let userMatch = {};
    if (search) {
      userMatch.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const teachers = await Teacher.find(matchQuery)
      .populate({
        path: 'user',
        match: userMatch,
        select: 'name email isActive profilePicture',
      })
      .populate('department', 'name code')
      .populate('subjects', 'name code class');

    // Filter out teachers where user details don't match the search filter
    const filteredTeachers = teachers.filter((t) => t.user !== null);

    // Apply manual pagination on filtered result
    const paginated = filteredTeachers.slice(skip, skip + parseInt(limit));

    res.status(200).json({
      success: true,
      data: paginated,
      pagination: {
        total: filteredTeachers.length,
        page: parseInt(page),
        pages: Math.ceil(filteredTeachers.length / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createTeacher = async (req, res) => {
  const { name, email, password, teacherId, department, subjects } = req.body;
  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const teacherIdExists = await Teacher.findOne({ teacherId });
    if (teacherIdExists) {
      return res.status(400).json({ success: false, message: 'Teacher ID already registered' });
    }

    // Create authenticable User
    const user = await User.create({
      name,
      email,
      password: password || 'teacher123', // default password
      role: 'Teacher',
    });

    // Create Teacher profile
    const teacher = await Teacher.create({
      user: user._id,
      teacherId: teacherId.toUpperCase(),
      department,
      subjects,
    });

    res.status(201).json({ success: true, data: teacher });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateTeacher = async (req, res) => {
  const { id } = req.params;
  const { name, email, isActive, teacherId, department, subjects } = req.body;
  try {
    const teacher = await Teacher.findById(id);
    if (!teacher) {
      return res.status(404).json({ success: false, message: 'Teacher not found' });
    }

    // Update User account
    const userUpdates = {};
    if (name) userUpdates.name = name;
    if (email) userUpdates.email = email;
    if (isActive !== undefined) userUpdates.isActive = isActive;

    await User.findByIdAndUpdate(teacher.user, userUpdates);

    // Update Teacher profile
    if (teacherId) teacher.teacherId = teacherId.toUpperCase();
    if (department) teacher.department = department;
    if (subjects) teacher.subjects = subjects;

    await teacher.save();

    res.status(200).json({ success: true, data: teacher });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteTeacher = async (req, res) => {
  const { id } = req.params;
  try {
    const teacher = await Teacher.findById(id);
    if (!teacher) {
      return res.status(404).json({ success: false, message: 'Teacher not found' });
    }

    // Delete User account first
    await User.findByIdAndDelete(teacher.user);
    // Delete Teacher profile
    await Teacher.findByIdAndDelete(id);

    res.status(200).json({ success: true, message: 'Teacher profile deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// STUDENT CRUD
// ==========================================
export const getStudents = async (req, res) => {
  try {
    const { department, classId, search, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    let matchQuery = {};
    if (department) matchQuery.department = department;
    if (classId) matchQuery.class = classId;

    let userMatch = {};
    if (search) {
      userMatch.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const students = await Student.find(matchQuery)
      .populate({
        path: 'user',
        match: userMatch,
        select: 'name email isActive profilePicture',
      })
      .populate('class', 'name')
      .populate('department', 'name code');

    // Filter out students where user is null (due to search filter mismatch)
    const filteredStudents = students.filter((s) => s.user !== null);
    const paginated = filteredStudents.slice(skip, skip + parseInt(limit));

    res.status(200).json({
      success: true,
      data: paginated,
      pagination: {
        total: filteredStudents.length,
        page: parseInt(page),
        pages: Math.ceil(filteredStudents.length / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createStudent = async (req, res) => {
  const { name, email, password, studentId, class: classId, section, department, parentName, parentContact } = req.body;
  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const studentIdExists = await Student.findOne({ studentId });
    if (studentIdExists) {
      return res.status(400).json({ success: false, message: 'Student ID (Roll Number) already registered' });
    }

    // Create User account
    const user = await User.create({
      name,
      email,
      password: password || 'student123', // default password
      role: 'Student',
    });

    // Create Student profile
    const student = await Student.create({
      user: user._id,
      studentId: studentId.toUpperCase(),
      class: classId,
      section,
      department,
      parentName,
      parentContact,
    });

    // Add Student to Class.students array
    await Class.findByIdAndUpdate(classId, { $addToSet: { students: student._id } });

    res.status(201).json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateStudent = async (req, res) => {
  const { id } = req.params;
  const { name, email, isActive, studentId, class: classId, section, department, parentName, parentContact } = req.body;
  try {
    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // Update User account details
    const userUpdates = {};
    if (name) userUpdates.name = name;
    if (email) userUpdates.email = email;
    if (isActive !== undefined) userUpdates.isActive = isActive;

    await User.findByIdAndUpdate(student.user, userUpdates);

    // If moving to a different class, manage Class.students lists
    if (classId && classId.toString() !== student.class.toString()) {
      // Remove from old class
      await Class.findByIdAndUpdate(student.class, { $pull: { students: student._id } });
      // Add to new class
      await Class.findByIdAndUpdate(classId, { $addToSet: { students: student._id } });
      student.class = classId;
    }

    // Update Student profile
    if (studentId) student.studentId = studentId.toUpperCase();
    if (section) student.section = section;
    if (department) student.department = department;
    if (parentName) student.parentName = parentName;
    if (parentContact) student.parentContact = parentContact;

    await student.save();

    res.status(200).json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteStudent = async (req, res) => {
  const { id } = req.params;
  try {
    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // Remove Student from Class.students list
    await Class.findByIdAndUpdate(student.class, { $pull: { students: student._id } });

    // Delete User account first
    await User.findByIdAndDelete(student.user);
    // Delete Student profile
    await Student.findByIdAndDelete(id);

    res.status(200).json({ success: true, message: 'Student profile deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// TIMETABLE CRUD
// ==========================================
export const getTimetables = async (req, res) => {
  const { classId } = req.params;
  try {
    const timetables = await Timetable.find({ class: classId })
      .populate('slots.subject', 'name code')
      .populate({
        path: 'slots.teacher',
        populate: { path: 'user', select: 'name' },
      });
    res.status(200).json({ success: true, data: timetables });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createOrUpdateTimetable = async (req, res) => {
  const { class: classId, day, slots } = req.body;
  try {
    // Check if timetable for class/day exists
    let timetable = await Timetable.findOne({ class: classId, day });

    if (timetable) {
      timetable.slots = slots;
      await timetable.save();
    } else {
      timetable = await Timetable.create({ class: classId, day, slots });
    }

    res.status(200).json({ success: true, data: timetable });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteTimetable = async (req, res) => {
  const { id } = req.params;
  try {
    const timetable = await Timetable.findByIdAndDelete(id);
    if (!timetable) {
      return res.status(404).json({ success: false, message: 'Timetable not found' });
    }
    res.status(200).json({ success: true, message: 'Timetable entry deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
