import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import dataService from '../services/dataService.js';
import { useToast } from '../components/Common/Toast.jsx';
import LoadingSpinner from '../components/Common/LoadingSpinner.jsx';
import EmptyState from '../components/Common/EmptyState.jsx';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react';

// Validation Schema for Add/Edit Student Form
const studentFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal('')),
  studentId: z.string().min(3, 'Student ID (Roll Number) is required'),
  class: z.string().min(1, 'Please select a class'),
  section: z.string().min(1, 'Please select a section'),
  department: z.string().min(1, 'Please select a department'),
  parentName: z.string().optional(),
  parentContact: z.string().optional(),
});

export const ManageStudents = () => {
  const { showToast } = useToast();
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter and pagination state
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modal control states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(studentFormSchema),
  });

  const fetchFiltersData = async () => {
    try {
      const [deptRes, classRes] = await Promise.all([
        dataService.getDepartments(),
        dataService.getClasses(),
      ]);
      if (deptRes.success) setDepartments(deptRes.data);
      if (classRes.success) setClasses(classRes.data);
    } catch (err) {
      console.error('Failed to load filter choices', err);
    }
  };

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await dataService.getStudents({
        search,
        department: selectedDept,
        classId: selectedClass,
        page,
        limit: 8,
      });
      if (res.success) {
        setStudents(res.data);
        setTotalPages(res.pagination.pages || 1);
      }
    } catch (err) {
      showToast('Failed to load students registry', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiltersData();
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [search, selectedDept, selectedClass, page]);

  const handleOpenAddModal = () => {
    setEditingStudent(null);
    reset({
      name: '',
      email: '',
      password: '',
      studentId: '',
      class: '',
      section: 'A',
      department: '',
      parentName: '',
      parentContact: '',
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (student) => {
    setEditingStudent(student);
    reset({
      name: student.user?.name || '',
      email: student.user?.email || '',
      password: '', // Leave blank unless updating
      studentId: student.studentId || '',
      class: student.class?._id || '',
      section: student.section || 'A',
      department: student.department?._id || '',
      parentName: student.parentName || '',
      parentContact: student.parentContact || '',
    });
    setModalOpen(true);
  };

  const handleFormSubmit = async (formData) => {
    try {
      if (editingStudent) {
        // Update student profile
        const payload = { ...formData };
        if (!payload.password) delete payload.password; // Don't update password if empty
        const res = await dataService.updateStudent(editingStudent._id, payload);
        if (res.success) {
          showToast('Student profile updated successfully', 'success');
          setModalOpen(false);
          fetchStudents();
        }
      } else {
        // Create student profile
        const res = await dataService.createStudent(formData);
        if (res.success) {
          showToast('Student registered successfully', 'success');
          setModalOpen(false);
          fetchStudents();
        }
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save student profile', 'error');
    }
  };

  const handleDeleteStudent = async (studentId) => {
    if (window.confirm('Are you sure you want to delete this student and their authentication profile?')) {
      try {
        const res = await dataService.deleteStudent(studentId);
        if (res.success) {
          showToast('Student profile deleted', 'success');
          fetchStudents();
        }
      } catch (err) {
        showToast('Failed to delete student', 'error');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Add Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-850 dark:text-slate-100">
            Student Registry
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Enroll and configure student accounts.
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 transition-all shadow-md shadow-brand-500/10 self-start sm:self-auto"
        >
          <Plus size={18} />
          Register Student
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-card rounded-2xl p-4 flex flex-col md:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search by name or Roll No..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all text-slate-800 dark:text-slate-200"
          />
        </div>

        {/* Dropdowns */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <select
              value={selectedDept}
              onChange={(e) => {
                setSelectedDept(e.target.value);
                setPage(1);
              }}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all text-slate-700 dark:text-slate-350 pr-8 appearance-none min-w-[160px]"
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept._id} value={dept._id}>
                  {dept.name}
                </option>
              ))}
            </select>
            <Filter size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-405 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={selectedClass}
              onChange={(e) => {
                setSelectedClass(e.target.value);
                setPage(1);
              }}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all text-slate-700 dark:text-slate-350 pr-8 appearance-none min-w-[160px]"
            >
              <option value="">All Classes</option>
              {classes.map((cls) => (
                <option key={cls._id} value={cls._id}>
                  {cls.name}
                </option>
              ))}
            </select>
            <Filter size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-405 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Main Students Display */}
      {loading ? (
        <LoadingSpinner />
      ) : students.length > 0 ? (
        <div className="space-y-4">
          {/* Desktop Table View */}
          <div className="hidden md:block glass-card rounded-2xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-850 text-xs font-semibold text-slate-450 dark:text-slate-500">
                  <th className="p-4">Roll ID</th>
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Department</th>
                  <th className="p-4">Class</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-sm">
                {students.map((student) => (
                  <tr key={student._id} className="text-slate-750 dark:text-slate-300 hover:bg-slate-50/20 dark:hover:bg-slate-900/10">
                    <td className="p-4 font-semibold tracking-wider text-xs">
                      {student.studentId}
                    </td>
                    <td className="p-4 flex items-center gap-3">
                      {student.user?.profilePicture ? (
                        <img
                          src={student.user.profilePicture}
                          alt=""
                          className="h-8 w-8 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center font-bold text-xs">
                          {student.user?.name?.charAt(0)}
                        </div>
                      )}
                      <span className="font-semibold text-slate-800 dark:text-slate-205">
                        {student.user?.name}
                      </span>
                    </td>
                    <td className="p-4">{student.user?.email}</td>
                    <td className="p-4">{student.department?.code}</td>
                    <td className="p-4">{student.class?.name} (Sec {student.section})</td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleOpenEditModal(student)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors"
                          title="Edit Profile"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteStudent(student._id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors"
                          title="Delete Account"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card-Based Grid View */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
            {students.map((student) => (
              <div key={student._id} className="glass-card rounded-2xl p-4 space-y-3 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {student.user?.profilePicture ? (
                      <img
                        src={student.user.profilePicture}
                        alt=""
                        className="h-10 w-10 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-400 flex items-center justify-center font-bold text-sm">
                        {student.user?.name?.charAt(0)}
                      </div>
                    )}
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-slate-200">
                        {student.user?.name}
                      </h4>
                      <span className="text-[10px] font-semibold text-slate-400 tracking-wider">
                        ROLL NO: {student.studentId}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditModal(student)}
                      className="p-2 rounded-lg text-slate-400 hover:text-brand-500"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDeleteStudent(student._id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-550"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs border-t border-slate-100 dark:border-slate-850 pt-3 text-slate-500 dark:text-slate-400">
                  <div>
                    <span className="text-[10px] uppercase font-medium text-slate-400">Class</span>
                    <p className="font-semibold text-slate-700 dark:text-slate-300">
                      {student.class?.name}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-medium text-slate-400">Dept</span>
                    <p className="font-semibold text-slate-700 dark:text-slate-300">
                      {student.department?.code}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-slate-200/50 dark:border-slate-800/50">
              <span className="text-xs text-slate-450 dark:text-slate-500">
                Page {page} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 disabled:opacity-50 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 disabled:opacity-50 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <EmptyState
          title="No students found"
          description="Enlist your first student to get started."
          actionLabel="Enroll Student"
          onActionClick={handleOpenAddModal}
        />
      )}

      {/* Enroll/Edit Student Dialog Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl w-full max-w-lg shadow-glass max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-855 dark:text-slate-100">
                {editingStudent ? 'Edit Student Details' : 'Register New Student'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit(handleFormSubmit)} className="p-5 overflow-y-auto space-y-4">
              {/* Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    {...register('name')}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-200"
                  />
                  {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name.message}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    {...register('email')}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-200"
                  />
                  {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>}
                </div>
              </div>

              {/* Password & StudentID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                    Password {editingStudent && '(Leave blank to retain)'}
                  </label>
                  <input
                    type="password"
                    {...register('password')}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-200"
                  />
                  {errors.password && <p className="text-xs text-rose-500 mt-1">{errors.password.message}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                    Student ID (Roll Number)
                  </label>
                  <input
                    type="text"
                    {...register('studentId')}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-850 dark:text-slate-200"
                  />
                  {errors.studentId && <p className="text-xs text-rose-500 mt-1">{errors.studentId.message}</p>}
                </div>
              </div>

              {/* Department, Class, Section */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                    Department
                  </label>
                  <select
                    {...register('department')}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-700 dark:text-slate-350"
                  >
                    <option value="">Select...</option>
                    {departments.map((dept) => (
                      <option key={dept._id} value={dept._id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                  {errors.department && <p className="text-xs text-rose-500 mt-1">{errors.department.message}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                    Class Course
                  </label>
                  <select
                    {...register('class')}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-700 dark:text-slate-350"
                  >
                    <option value="">Select...</option>
                    {classes.map((cls) => (
                      <option key={cls._id} value={cls._id}>
                        {cls.name}
                      </option>
                    ))}
                  </select>
                  {errors.class && <p className="text-xs text-rose-500 mt-1">{errors.class.message}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                    Section
                  </label>
                  <select
                    {...register('section')}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-700 dark:text-slate-350"
                  >
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                  </select>
                  {errors.section && <p className="text-xs text-rose-500 mt-1">{errors.section.message}</p>}
                </div>
              </div>

              {/* Parents Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-850">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                    Parent / Guardian Name
                  </label>
                  <input
                    type="text"
                    {...register('parentName')}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                    Parent Contact Number
                  </label>
                  <input
                    type="text"
                    {...register('parentContact')}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl text-sm font-semibold text-slate-650 dark:text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-600 text-white font-semibold rounded-xl text-sm hover:bg-brand-707"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default ManageStudents;
