import api from './api.js';

export const dataService = {
  // ==========================================
  // DASHBOARD DATA
  // ==========================================
  getAdminDashboard: async () => {
    const response = await api.get('/dashboard/admin');
    return response.data;
  },

  getTeacherDashboard: async () => {
    const response = await api.get('/dashboard/teacher');
    return response.data;
  },

  getStudentDashboard: async () => {
    const response = await api.get('/dashboard/student');
    return response.data;
  },

  // ==========================================
  // DEPARTMENTS
  // ==========================================
  getDepartments: async () => {
    const response = await api.get('/admin/departments');
    return response.data;
  },

  createDepartment: async (data) => {
    const response = await api.post('/admin/departments', data);
    return response.data;
  },

  updateDepartment: async (id, data) => {
    const response = await api.put(`/admin/departments/${id}`, data);
    return response.data;
  },

  deleteDepartment: async (id) => {
    const response = await api.delete(`/admin/departments/${id}`);
    return response.data;
  },

  // ==========================================
  // CLASSES
  // ==========================================
  getClasses: async (params) => {
    const response = await api.get('/admin/classes', { params });
    return response.data;
  },

  createClass: async (data) => {
    const response = await api.post('/admin/classes', data);
    return response.data;
  },

  updateClass: async (id, data) => {
    const response = await api.put(`/admin/classes/${id}`, data);
    return response.data;
  },

  deleteClass: async (id) => {
    const response = await api.delete(`/admin/classes/${id}`);
    return response.data;
  },

  // ==========================================
  // SUBJECTS
  // ==========================================
  getSubjects: async (params) => {
    const response = await api.get('/admin/subjects', { params });
    return response.data;
  },

  createSubject: async (data) => {
    const response = await api.post('/admin/subjects', data);
    return response.data;
  },

  updateSubject: async (id, data) => {
    const response = await api.put(`/admin/subjects/${id}`, data);
    return response.data;
  },

  deleteSubject: async (id) => {
    const response = await api.delete(`/admin/subjects/${id}`);
    return response.data;
  },

  // ==========================================
  // TEACHERS
  // ==========================================
  getTeachers: async (params) => {
    const response = await api.get('/admin/teachers', { params });
    return response.data;
  },

  createTeacher: async (data) => {
    const response = await api.post('/admin/teachers', data);
    return response.data;
  },

  updateTeacher: async (id, data) => {
    const response = await api.put(`/admin/teachers/${id}`, data);
    return response.data;
  },

  deleteTeacher: async (id) => {
    const response = await api.delete(`/admin/teachers/${id}`);
    return response.data;
  },

  // ==========================================
  // STUDENTS
  // ==========================================
  getStudents: async (params) => {
    const response = await api.get('/admin/students', { params });
    return response.data;
  },

  createStudent: async (data) => {
    const response = await api.post('/admin/students', data);
    return response.data;
  },

  updateStudent: async (id, data) => {
    const response = await api.put(`/admin/students/${id}`, data);
    return response.data;
  },

  deleteStudent: async (id) => {
    const response = await api.delete(`/admin/students/${id}`);
    return response.data;
  },

  // ==========================================
  // TIMETABLES
  // ==========================================
  getTimetables: async (classId) => {
    const response = await api.get(`/admin/timetables/${classId}`);
    return response.data;
  },

  createOrUpdateTimetable: async (data) => {
    const response = await api.post('/admin/timetables', data);
    return response.data;
  },

  deleteTimetable: async (id) => {
    const response = await api.delete(`/admin/timetables/${id}`);
    return response.data;
  },

  // ==========================================
  // TEACHER FEATURES
  // ==========================================
  getTeacherClassesAndSubjects: async () => {
    const response = await api.get('/teacher/classes-subjects');
    return response.data;
  },

  getStudentsForAttendance: async (classId, section) => {
    const response = await api.get('/teacher/students', {
      params: { classId, section },
    });
    return response.data;
  },

  markAttendance: async (data) => {
    const response = await api.post('/teacher/attendance', data);
    return response.data;
  },

  updateAttendanceRecord: async (id, status) => {
    const response = await api.put(`/teacher/attendance/${id}`, { status });
    return response.data;
  },

  getAttendanceHistory: async (params) => {
    const response = await api.get('/teacher/attendance-history', { params });
    return response.data;
  },
};
export default dataService;
