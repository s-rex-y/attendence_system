import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import dataService from '../services/dataService.js';
import { useToast } from '../components/Common/Toast.jsx';
import LoadingSpinner from '../components/Common/LoadingSpinner.jsx';
import EmptyState from '../components/Common/EmptyState.jsx';
import { Search, Plus, Edit2, Trash2, X, Filter } from 'lucide-react';

const classFormSchema = z.object({
  name: z.string().min(2, 'Class name must be at least 2 characters'),
  department: z.string().min(1, 'Please select a department'),
  sectionsString: z.string().min(1, 'Sections definition is required (e.g. A, B, C)'),
});

export const ManageClasses = () => {
  const { showToast } = useToast();
  const [classes, setClasses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');

  // Modal Control
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(classFormSchema),
  });

  const fetchDepartments = async () => {
    try {
      const res = await dataService.getDepartments();
      if (res.success) setDepartments(res.data);
    } catch (err) {
      console.error('Failed to load departments', err);
    }
  };

  const fetchClasses = async () => {
    setLoading(true);
    try {
      const res = await dataService.getClasses({
        search,
        department: selectedDept,
      });
      if (res.success) {
        setClasses(res.data);
      }
    } catch (err) {
      showToast('Failed to load classes', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    fetchClasses();
  }, [search, selectedDept]);

  const handleOpenAddModal = () => {
    setEditingClass(null);
    reset({
      name: '',
      department: '',
      sectionsString: 'A, B',
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (classObj) => {
    setEditingClass(classObj);
    reset({
      name: classObj.name || '',
      department: classObj.department?._id || '',
      sectionsString: classObj.sections ? classObj.sections.join(', ') : 'A',
    });
    setModalOpen(true);
  };

  const handleFormSubmit = async (formData) => {
    // Parse sections string to array: "A, B" -> ["A", "B"]
    const sections = formData.sectionsString
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s !== '');

    const payload = {
      name: formData.name,
      department: formData.department,
      sections,
    };

    try {
      if (editingClass) {
        const res = await dataService.updateClass(editingClass._id, payload);
        if (res.success) {
          showToast('Class details updated', 'success');
          setModalOpen(false);
          fetchClasses();
        }
      } else {
        const res = await dataService.createClass(payload);
        if (res.success) {
          showToast('Class created successfully', 'success');
          setModalOpen(false);
          fetchClasses();
        }
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save class config', 'error');
    }
  };

  const handleDeleteClass = async (classId) => {
    if (window.confirm('Are you sure you want to delete this class? This will impact student rosters.')) {
      try {
        const res = await dataService.deleteClass(classId);
        if (res.success) {
          showToast('Class profile deleted', 'success');
          fetchClasses();
        }
      } catch (err) {
        showToast('Failed to delete class', 'error');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-850 dark:text-slate-105">
            Class Directories
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Register academic classes, courses, and map sections.
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 transition-all shadow-md shadow-brand-500/10 self-start sm:self-auto"
        >
          <Plus size={18} />
          Create Class
        </button>
      </div>

      {/* Filter and Search */}
      <div className="glass-card rounded-2xl p-4 flex flex-col md:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search by class name..."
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
              className="bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-850 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all text-slate-700 dark:text-slate-350 pr-8 appearance-none min-w-[180px]"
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

      {/* Grid displays */}
      {loading ? (
        <LoadingSpinner />
      ) : classes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((cls) => (
            <div key={cls._id} className="glass-card rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between">
                  <h4 className="font-bold text-slate-850 dark:text-slate-105 leading-tight">
                    {cls.name}
                  </h4>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditModal(cls)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors"
                      title="Edit Class"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => handleDeleteClass(cls._id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-50 dark:hover:bg-slate-855 transition-colors"
                      title="Delete Class"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-450 dark:text-slate-500 mt-1">
                  Department: <span className="font-semibold">{cls.department?.code || 'N/A'}</span>
                </p>
              </div>

              <div className="border-t border-slate-105 dark:border-slate-850 pt-3 flex items-center justify-between">
                <div>
                  <span className="text-[9px] uppercase font-semibold text-slate-400 block mb-0.5">Sections</span>
                  <div className="flex flex-wrap gap-1">
                    {cls.sections.map((sec, idx) => (
                      <span key={idx} className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-1.5 py-0.5 rounded">
                        {sec}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[9px] uppercase font-semibold text-slate-400 block mb-0.5">Students</span>
                  <p className="text-xs font-bold text-slate-750 dark:text-slate-300">
                    {cls.students ? cls.students.length : 0} enrolled
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No classes available"
          description="Build classes to link courses and student rosters."
          actionLabel="Create Class"
          onActionClick={handleOpenAddModal}
        />
      )}

      {/* Add / Edit Class Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl w-full max-w-md shadow-glass">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-850 dark:text-slate-100">
                {editingClass ? 'Edit Class Configuration' : 'Create Class Batch'}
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
                <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1.5">
                  Class Name
                </label>
                <input
                  type="text"
                  {...register('name')}
                  placeholder="e.g. B.Tech CSE - 1st Semester"
                  className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-850 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-805 dark:text-slate-200"
                />
                {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1.5">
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
                <label className="block text-xs font-semibold text-slate-655 dark:text-slate-400 mb-1.5">
                  Sections List (comma separated list)
                </label>
                <input
                  type="text"
                  {...register('sectionsString')}
                  placeholder="e.g. A, B, C, D"
                  className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-850 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-805 dark:text-slate-200"
                />
                {errors.sectionsString && <p className="text-xs text-rose-500 mt-1">{errors.sectionsString.message}</p>}
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl text-sm font-semibold text-slate-650 dark:text-slate-450"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-600 text-white font-semibold rounded-xl text-sm hover:bg-brand-700"
                >
                  Save Class
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default ManageClasses;
