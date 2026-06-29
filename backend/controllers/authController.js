import User from '../models/User.js';
import Student from '../models/Student.js';
import Teacher from '../models/Teacher.js';
import { generateAccessToken, generateRefreshToken } from '../utils/tokenUtils.js';

// Setup Default Admin Account
export const setupAdmin = async (req, res) => {
  try {
    const adminExists = await User.findOne({ role: 'Admin' });
    if (adminExists) {
      return res.status(400).json({
        success: false,
        message: 'Administrator account already configured',
      });
    }

    const defaultAdmin = await User.create({
      name: 'System Admin',
      email: 'admin@school.com',
      password: 'admin123', // Will be hashed automatically by userSchema pre-save hook
      role: 'Admin',
      isActive: true,
    });

    res.status(201).json({
      success: true,
      message: 'Default admin account created successfully',
      email: defaultAdmin.email,
      role: defaultAdmin.role,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Login user
export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Your account is deactivated' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Save refresh token to user
    user.refreshToken = refreshToken;
    await user.save();

    // Fetch extra info based on role
    let extraInfo = {};
    if (user.role === 'Student') {
      const studentDetails = await Student.findOne({ user: user._id })
        .populate('class', 'name')
        .populate('department', 'name code');
      if (studentDetails) {
        extraInfo = {
          studentId: studentDetails.studentId,
          classId: studentDetails.class?._id,
          className: studentDetails.class?.name,
          departmentName: studentDetails.department?.name,
          section: studentDetails.section,
        };
      }
    } else if (user.role === 'Teacher') {
      const teacherDetails = await Teacher.findOne({ user: user._id })
        .populate('department', 'name code')
        .populate('subjects', 'name code');
      if (teacherDetails) {
        extraInfo = {
          teacherId: teacherDetails.teacherId,
          departmentName: teacherDetails.department?.name,
          subjects: teacherDetails.subjects.map((sub) => ({ id: sub._id, name: sub.name, code: sub.code })),
        };
      }
    }

    res.status(200).json({
      success: true,
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profilePicture: user.profilePicture,
        ...extraInfo,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Refresh access token
export const refresh = async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({ success: false, message: 'Refresh token is required' });
  }

  try {
    const user = await User.findOne({ refreshToken });
    if (!user) {
      return res.status(403).json({ success: false, message: 'Invalid refresh token' });
    }

    // Generate new tokens
    const accessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    // Rotate refresh token
    user.refreshToken = newRefreshToken;
    await user.save();

    res.status(200).json({
      success: true,
      accessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Logout user
export const logout = async (req, res) => {
  const { refreshToken } = req.body;

  try {
    const user = await User.findOne({ refreshToken });
    if (user) {
      user.refreshToken = null;
      await user.save();
    }

    res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get current user profile details
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    let extraInfo = {};
    if (user.role === 'Student') {
      const studentDetails = await Student.findOne({ user: user._id })
        .populate('class', 'name')
        .populate('department', 'name code');
      if (studentDetails) {
        extraInfo = {
          studentId: studentDetails.studentId,
          classId: studentDetails.class?._id,
          className: studentDetails.class?.name,
          departmentId: studentDetails.department?._id,
          departmentName: studentDetails.department?.name,
          section: studentDetails.section,
          parentName: studentDetails.parentName,
          parentContact: studentDetails.parentContact,
        };
      }
    } else if (user.role === 'Teacher') {
      const teacherDetails = await Teacher.findOne({ user: user._id })
        .populate('department', 'name code')
        .populate('subjects', 'name code');
      if (teacherDetails) {
        extraInfo = {
          teacherId: teacherDetails.teacherId,
          departmentId: teacherDetails.department?._id,
          departmentName: teacherDetails.department?.name,
          subjects: teacherDetails.subjects.map((sub) => ({ id: sub._id, name: sub.name, code: sub.code })),
        };
      }
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profilePicture: user.profilePicture,
        isActive: user.isActive,
        ...extraInfo,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Edit Profile
export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { name, email, password, parentName, parentContact } = req.body;

    if (name) user.name = name;
    if (email) user.email = email;
    if (password) user.password = password; // pre-save hashes this automatically

    await user.save();

    if (user.role === 'Student') {
      const student = await Student.findOne({ user: user._id });
      if (student) {
        if (parentName) student.parentName = parentName;
        if (parentContact) student.parentContact = parentContact;
        await student.save();
      }
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
