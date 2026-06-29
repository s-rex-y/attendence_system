import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import dataService from '../services/dataService.js';
import { useToast } from '../components/Common/Toast.jsx';
import LoadingSpinner from '../components/Common/LoadingSpinner.jsx';
import EmptyState from '../components/Common/EmptyState.jsx';
import { Search, Plus, Edit2, Trash2, X, Filter } from 'lucide-react';

const subjectFormSchema = z.object({
  name: z.string().min(2, 'Subject name must be at least 2 characters'),
  code: z.string().min(2, 'Subject code must be at least 2 characters'),
  department: z.string().min(1, 'Please select a department'),
  class: z.string().min(1, 'Please select a class'),
});

export const ManageSubjects = () => {
  const { showToast } = useToast();
  const [subjects, setSubjects] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedClass, setSelectedClass] = useState('');

  // Modal Control
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(subjectFormSchema),
  });

  const fetchFilters = async () => {
    try {
      const [deptRes, classRes] = await Promise.all([
        dataService.getDepartments(),
        dataService.getClasses(),
      ]);
      if (deptRes.success) setDepartments(deptRes.data);
      if (classRes.success) setClasses(classRes.data);
    } catch (err) {
      console.error('Failed to load filter metadata', err);
    }
  };

  const fetchSubjects = async () => {
    setLoading(true);
    try {
      const res = await dataService.getSubjects({
        search,
        department: selectedDept,
        classId: selectedClass,
      });
      if (res.success) {
        setSubjects(res.data);
      }
    } catch (err) {
      showToast('Failed to load subjects', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFilters();
  }, []);

  useEffect(() => {
    fetchSubjects();
  }, [search, selectedDept, selectedClass]);

  const handleOpenAddModal = () => {
    setEditingSubject(null);
    reset({
      name: '',
      code: '',
      department: '',
      class: '',
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (subject) => {
    setEditingSubject(subject);
    reset({
      name: subject.name || '',
      code: subject.code || '',
      department: subject.department?._id || '',
      class: subject.class?._id || '',
    });
    setModalOpen(true);
  };

  const handleFormSubmit = async (formData) => {
    try {
      if (editingSubject) {
        const res = await dataService.updateSubject(editingSubject._id, formData);
        if (res.success) {
          showToast('Subject updated successfully', 'success');
          setModalOpen(false);
          fetchSubjects();
        }
      } else {
        const res = await dataService.createSubject(formData);
        if (res.success) {
          showToast('Subject registered successfully', 'success');
          setModalOpen(false);
          fetchSubjects();
        }
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save subject', 'error');
    }
  };

  const handleDeleteSubject = async (subjectId) => {
    if (window.confirm('Are you sure you want to delete this subject? This might impact attendance history records.')) {
      try {
        const res = await dataService.deleteSubject(subjectId);
        if (res.success) {
          showToast('Subject profile deleted', 'success');
          fetchSubjects();
        }
      } catch (err) {
        showToast('Failed to delete subject', 'error');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-850 dark:text-slate-100">
            Subject Catalogs
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure academic courses and map subjects to classes.
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 transition-all shadow-md shadow-brand-500/10 self-start sm:self-auto"
        >
          <Plus size={18} />
          Create Subject
        </button>
      </div>

      {/* Filter and Search */}
      <div className="glass-card rounded-2xl p-4 flex flex-col md:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search by subject name or code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all text-slate-800 dark:text-slate-205"
          />
        </div>

        {/* Dropdowns */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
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
              onChange={(e) => setSelectedClass(e.target.value)}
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

      {/* Main Subjects Space */}
      {loading ? (
        <LoadingSpinner />
      ) : subjects.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((subject) => (
            <div key={subject._id} className="glass-card rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between">
                  <span className="text-[10px] font-bold bg-brand-500/10 text-brand-600 dark:text-brand-400 px-2 py-0.5 rounded tracking-wide uppercase">
                    {subject.code}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditModal(subject)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors"
                      title="Edit Subject"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => handleDeleteSubject(subject._id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-50 dark:hover:bg-slate-855 transition-colors"
                      title="Delete Subject"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <h4 className="font-bold text-slate-850 dark:text-slate-105 mt-2 leading-tight">
                  {subject.name}
                </h4>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs border-t border-slate-100 dark:border-slate-850 pt-3 text-slate-500 dark:text-slate-400">
                <div>
                  <span className="text-[9px] uppercase font-semibold text-slate-400 block mb-0.5">Dept</span>
                  <p className="font-semibold text-slate-700 dark:text-slate-300 truncate">
                    {subject.department?.name}
                  </p>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-semibold text-slate-400 block mb-0.5">Class Mapping</span>
                  <p className="font-semibold text-slate-700 dark:text-slate-300 truncate">
                    {subject.class?.name}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No subjects registered"
          description="Register subjects to configure courses and timetable slots."
          actionLabel="Create Subject"
          onActionClick={handleOpenAddModal}
        />
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl w-full max-w-md shadow-glass">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-850 dark:text-slate-100">
                {editingSubject ? 'Edit Subject Parameters' : 'Create New Subject'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-855"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit(handleFormSubmit)} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                  Subject Name
                </label>
                <input
                  type="text"
                  {...register('name')}
                  placeholder="e.g. Database Management Systems"
                  className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-850 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-200"
                />
                {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                  Subject Code
                </label>
                <input
                  type="text"
                  {...register('code')}
                  placeholder="e.g. CS-302"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-200"
                />
                {errors.code && <p className="text-xs text-rose-500 mt-1">{errors.code.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                    Department
                  </label>
                  <select
                    {...register('department')}
                    className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-700 dark:text-slate-350"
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
                    Target Class
                  </label>
                  <select
                    {...register('class')}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-700 dark:text-slate-355"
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
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl text-sm font-semibold text-slate-650 dark:text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-600 text-white font-semibold rounded-xl text-sm hover:bg-brand-700"
                >
                  Save Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default ManageSubjects;
