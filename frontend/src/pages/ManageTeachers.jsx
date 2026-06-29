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

const teacherFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal('')),
  teacherId: z.string().min(3, 'Teacher ID is required'),
  department: z.string().min(1, 'Please select a department'),
});

export const ManageTeachers = () => {
  const { showToast } = useToast();
  const [teachers, setTeachers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [subjectsList, setSubjectsList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Pagination states
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modal Control
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [checkedSubjects, setCheckedSubjects] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(teacherFormSchema),
  });

  const fetchFiltersAndSubjects = async () => {
    try {
      const [deptRes, subjRes] = await Promise.all([
        dataService.getDepartments(),
        dataService.getSubjects(),
      ]);
      if (deptRes.success) setDepartments(deptRes.data);
      if (subjRes.success) setSubjectsList(subjRes.data);
    } catch (err) {
      console.error('Failed to load filters metadata', err);
    }
  };

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const res = await dataService.getTeachers({
        search,
        department: selectedDept,
        page,
        limit: 8,
      });
      if (res.success) {
        setTeachers(res.data);
        setTotalPages(res.pagination.pages || 1);
      }
    } catch (err) {
      showToast('Failed to load teaching staff', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiltersAndSubjects();
  }, []);

  useEffect(() => {
    fetchTeachers();
  }, [search, selectedDept, page]);

  const handleOpenAddModal = () => {
    setEditingTeacher(null);
    setCheckedSubjects([]);
    reset({
      name: '',
      email: '',
      password: '',
      teacherId: '',
      department: '',
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (teacher) => {
    setEditingTeacher(teacher);
    setCheckedSubjects(teacher.subjects ? teacher.subjects.map((s) => s._id || s) : []);
    reset({
      name: teacher.user?.name || '',
      email: teacher.user?.email || '',
      password: '', // Leave blank unless updating
      teacherId: teacher.teacherId || '',
      department: teacher.department?._id || '',
    });
    setModalOpen(true);
  };

  const handleSubjectCheckboxChange = (subjectId) => {
    setCheckedSubjects((prev) =>
      prev.includes(subjectId)
        ? prev.filter((id) => id !== subjectId)
        : [...prev, subjectId]
    );
  };

  const handleFormSubmit = async (formData) => {
    const payload = {
      ...formData,
      subjects: checkedSubjects,
    };
    if (!payload.password) delete payload.password; // Don't update password if empty

    try {
      if (editingTeacher) {
        const res = await dataService.updateTeacher(editingTeacher._id, payload);
        if (res.success) {
          showToast('Teacher profile updated', 'success');
          setModalOpen(false);
          fetchTeachers();
        }
      } else {
        const res = await dataService.createTeacher(payload);
        if (res.success) {
          showToast('Teacher registered successfully', 'success');
          setModalOpen(false);
          fetchTeachers();
        }
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save teacher profile', 'error');
    }
  };

  const handleDeleteTeacher = async (teacherId) => {
    if (window.confirm('Are you sure you want to delete this teacher and their user account?')) {
      try {
        const res = await dataService.deleteTeacher(teacherId);
        if (res.success) {
          showToast('Teacher profile deleted', 'success');
          fetchTeachers();
        }
      } catch (err) {
        showToast('Failed to delete teacher', 'error');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Add Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-850 dark:text-slate-100">
            Teaching Staff
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Register and manage academic instructors.
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 transition-all shadow-md shadow-brand-500/10 self-start sm:self-auto"
        >
          <Plus size={18} />
          Register Teacher
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-card rounded-2xl p-4 flex flex-col md:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search by name, email or Staff ID..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all text-slate-800 dark:text-slate-205"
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
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all text-slate-700 dark:text-slate-350 pr-8 appearance-none min-w-[180px]"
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
        </div>
      </div>

      {/* Grid or Cards */}
      {loading ? (
        <LoadingSpinner />
      ) : teachers.length > 0 ? (
        <div className="space-y-4">
          {/* Desktop Table View */}
          <div className="hidden md:block glass-card rounded-2xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-850 text-xs font-semibold text-slate-450 dark:text-slate-500">
                  <th className="p-4">Staff ID</th>
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Department</th>
                  <th className="p-4">Assigned Subjects</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-sm">
                {teachers.map((teacher) => (
                  <tr key={teacher._id} className="text-slate-750 dark:text-slate-300 hover:bg-slate-50/20 dark:hover:bg-slate-900/10">
                    <td className="p-4 font-semibold tracking-wider text-xs">
                      {teacher.teacherId}
                    </td>
                    <td className="p-4 flex items-center gap-3">
                      {teacher.user?.profilePicture ? (
                        <img
                          src={teacher.user.profilePicture}
                          alt=""
                          className="h-8 w-8 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center font-bold text-xs">
                          {teacher.user?.name?.charAt(0)}
                        </div>
                      )}
                      <span className="font-semibold text-slate-800 dark:text-slate-205">
                        {teacher.user?.name}
                      </span>
                    </td>
                    <td className="p-4">{teacher.user?.email}</td>
                    <td className="p-4">{teacher.department?.code}</td>
                    <td className="p-4 max-w-[200px]">
                      <div className="flex flex-wrap gap-1">
                        {teacher.subjects && teacher.subjects.length > 0 ? (
                          teacher.subjects.map((subj) => (
                            <span key={subj._id} className="text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded">
                              {subj.code}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-400">None assigned</span>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleOpenEditModal(teacher)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors"
                          title="Edit Teacher"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteTeacher(teacher._id)}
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

          {/* Mobile Card Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
            {teachers.map((teacher) => (
              <div key={teacher._id} className="glass-card rounded-2xl p-4 space-y-3 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {teacher.user?.profilePicture ? (
                      <img
                        src={teacher.user.profilePicture}
                        alt=""
                        className="h-10 w-10 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-400 flex items-center justify-center font-bold text-sm">
                        {teacher.user?.name?.charAt(0)}
                      </div>
                    )}
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-slate-200">
                        {teacher.user?.name}
                      </h4>
                      <span className="text-[10px] font-semibold text-slate-450 tracking-wider">
                        STAFF ID: {teacher.teacherId}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditModal(teacher)}
                      className="p-2 rounded-lg text-slate-400 hover:text-brand-500"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDeleteTeacher(teacher._id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-550"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="text-xs space-y-2 border-t border-slate-100 dark:border-slate-850 pt-3 text-slate-500 dark:text-slate-400">
                  <div className="flex justify-between">
                    <span className="text-[10px] uppercase font-medium text-slate-400">Dept</span>
                    <p className="font-semibold text-slate-700 dark:text-slate-350">{teacher.department?.code}</p>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-medium text-slate-400">Courses</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {teacher.subjects && teacher.subjects.length > 0 ? (
                        teacher.subjects.map((subj) => (
                          <span key={subj._id} className="text-[9px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-1.5 py-0.5 rounded">
                            {subj.code}
                          </span>
                        ))
                      ) : (
                        <p className="text-[11px] text-slate-400 font-medium">None assigned</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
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
          title="No instructors found"
          description="Register your first instructor account."
          actionLabel="Enroll Teacher"
          onActionClick={handleOpenAddModal}
        />
      )}

      {/* Edit/Add Teacher Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl w-full max-w-lg shadow-glass max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-850 dark:text-slate-100">
                {editingTeacher ? 'Edit Teacher Details' : 'Register New Instructor'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-855"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit(handleFormSubmit)} className="p-5 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-605 dark:text-slate-400 mb-1.5">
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
                  <label className="block text-xs font-semibold text-slate-605 dark:text-slate-400 mb-1.5">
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-605 dark:text-slate-400 mb-1.5">
                    Password {editingTeacher && '(Leave blank to retain)'}
                  </label>
                  <input
                    type="password"
                    {...register('password')}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-200"
                  />
                  {errors.password && <p className="text-xs text-rose-500 mt-1">{errors.password.message}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-605 dark:text-slate-400 mb-1.5">
                    Teacher Staff ID
                  </label>
                  <input
                    type="text"
                    {...register('teacherId')}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-200"
                  />
                  {errors.teacherId && <p className="text-xs text-rose-500 mt-1">{errors.teacherId.message}</p>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-605 dark:text-slate-400 mb-1.5">
                  Department Division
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

              {/* Subject checklist */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-850">
                <label className="block text-xs font-semibold text-slate-605 dark:text-slate-400 mb-2">
                  Assign Subjects
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto border border-slate-100 dark:border-slate-800 rounded-xl p-3 bg-slate-50/50 dark:bg-slate-950/20">
                  {subjectsList.length > 0 ? (
                    subjectsList.map((subject) => (
                      <label
                        key={subject._id}
                        className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none"
                      >
                        <input
                          type="checkbox"
                          checked={checkedSubjects.includes(subject._id)}
                          onChange={() => handleSubjectCheckboxChange(subject._id)}
                          className="rounded text-brand-600 focus:ring-brand-500 h-3.5 w-3.5"
                        />
                        <span>
                          {subject.name} ({subject.code})
                        </span>
                      </label>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400 col-span-2">No subjects available</span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-805 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl text-sm font-semibold text-slate-650 dark:text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-600 text-white font-semibold rounded-xl text-sm hover:bg-brand-700"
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
export default ManageTeachers;
