import React, { useEffect, useState } from 'react';
import dataService from '../services/dataService.js';
import { useToast } from '../components/Common/Toast.jsx';
import LoadingSpinner from '../components/Common/LoadingSpinner.jsx';
import EmptyState from '../components/Common/EmptyState.jsx';
import { Download, FileSpreadsheet, FileText, Calendar, Search, Edit2, X, Filter } from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

export const ViewAttendanceHistory = () => {
  const { showToast } = useToast();
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  
  // Filter States
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedDate, setSelectedDate] = useState('');

  // Records state
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  // Edit Modal State
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [newStatus, setNewStatus] = useState('Present');
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [teacherMeta, classesRes] = await Promise.all([
          dataService.getTeacherClassesAndSubjects(),
          dataService.getClasses(),
        ]);
        if (teacherMeta.success) setSubjects(teacherMeta.data);
        if (classesRes.success) setClasses(classesRes.data);
      } catch (err) {
        showToast('Failed to load classes or subjects', 'error');
      }
    };
    fetchMetadata();
  }, []);

  const handleFetchHistory = async () => {
    setLoading(true);
    try {
      const res = await dataService.getAttendanceHistory({
        date: selectedDate || undefined,
        classId: selectedClass || undefined,
        subjectId: selectedSubject || undefined,
        section: selectedSection || undefined,
      });
      if (res.success) {
        setHistory(res.data);
      }
    } catch (err) {
      showToast('Failed to load attendance logs', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleFetchHistory();
  }, [selectedClass, selectedSubject, selectedSection, selectedDate]);

  const handleOpenEditModal = (record) => {
    setEditingRecord(record);
    setNewStatus(record.status);
    setEditModalOpen(true);
  };

  const handleUpdateStatusSubmit = async (e) => {
    e.preventDefault();
    setSavingEdit(true);
    try {
      const res = await dataService.updateAttendanceRecord(editingRecord._id, newStatus);
      if (res.success) {
        showToast('Attendance status updated successfully', 'success');
        setEditModalOpen(false);
        handleFetchHistory(); // Reload history logs
      }
    } catch (err) {
      showToast('Failed to update status', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  // ==========================================
  // EXPORT UTILITIES (CSV & PDF)
  // ==========================================
  const handleExportCSV = () => {
    if (history.length === 0) {
      showToast('No records to export', 'error');
      return;
    }

    const headers = ['Date', 'Roll ID', 'Student Name', 'Class', 'Subject', 'Status'];
    const rows = history.map((rec) => [
      new Date(rec.date).toISOString().split('T')[0],
      rec.student?.studentId || 'N/A',
      rec.student?.user?.name || 'N/A',
      rec.class?.name || 'N/A',
      rec.subject ? `${rec.subject.name} (${rec.subject.code})` : 'N/A',
      rec.status,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.map((val) => `"${val}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `attendance_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV report downloaded successfully', 'success');
  };

  const handleExportPDF = () => {
    if (history.length === 0) {
      showToast('No records to export', 'error');
      return;
    }

    try {
      const doc = new jsPDF();
      
      // Document Header info
      doc.setFontSize(18);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text('Attendance History Log Summary', 14, 20);
      
      doc.setFontSize(10);
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text(`Generated on: ${new Date().toLocaleDateString()} | Total Logs: ${history.length}`, 14, 26);
      
      doc.setDrawColor(226, 232, 240); // slate-200
      doc.line(14, 28, 196, 28);

      const tableColumn = ['Date', 'Roll ID', 'Student Name', 'Class', 'Subject', 'Status'];
      const tableRows = history.map((rec) => [
        new Date(rec.date).toISOString().split('T')[0],
        rec.student?.studentId || 'N/A',
        rec.student?.user?.name || 'N/A',
        rec.class?.name || 'N/A',
        rec.subject ? `${rec.subject.name} (${rec.subject.code})` : 'N/A',
        rec.status,
      ]);

      doc.autoTable({
        head: [tableColumn],
        body: tableRows,
        startY: 32,
        theme: 'striped',
        headStyles: { fillColor: [77, 114, 255] }, // brand-500
        styles: { fontSize: 9, font: 'helvetica' },
      });

      doc.save(`attendance_report_${Date.now()}.pdf`);
      showToast('PDF report downloaded successfully', 'success');
    } catch (error) {
      console.error(error);
      showToast('Failed to generate PDF document', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-850 dark:text-slate-100">
            Attendance Logs & History
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Search marked sheets, update individual records, and export reports.
          </p>
        </div>
        <div className="flex gap-2 self-start sm:self-auto">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-205 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-xs font-semibold text-slate-655 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-850"
          >
            <FileSpreadsheet size={16} />
            Export CSV
          </button>
          <button
            onClick={handleExportPDF}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-semibold hover:bg-brand-700 shadow-md shadow-brand-500/10"
          >
            <FileText size={16} />
            Export PDF
          </button>
        </div>
      </div>

      {/* Interactive Filters Panel */}
      <div className="glass-card rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Class */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Class
          </label>
          <div className="relative">
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-700 dark:text-slate-350 pr-8 appearance-none"
            >
              <option value="">All Classes</option>
              {classes.map((cls) => (
                <option key={cls._id} value={cls._id}>
                  {cls.name}
                </option>
              ))}
            </select>
            <Filter size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-405 pointer-events-none" />
          </div>
        </div>

        {/* Subject */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Subject
          </label>
          <div className="relative">
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-700 dark:text-slate-355 pr-8 appearance-none"
            >
              <option value="">All Subjects</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
            <Filter size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-405 pointer-events-none" />
          </div>
        </div>

        {/* Section */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Section
          </label>
          <div className="relative">
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-700 dark:text-slate-350 pr-8 appearance-none"
            >
              <option value="">All Sections</option>
              <option value="A">Section A</option>
              <option value="B">Section B</option>
              <option value="C">Section C</option>
              <option value="D">Section D</option>
            </select>
            <Filter size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-405 pointer-events-none" />
          </div>
        </div>

        {/* Date */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Date
          </label>
          <div className="relative">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-4 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-750 dark:text-slate-200"
            />
          </div>
        </div>
      </div>

      {/* History logs Table */}
      {loading ? (
        <LoadingSpinner />
      ) : history.length > 0 ? (
        <div className="glass-card rounded-2xl overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden md:block">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-850 text-xs font-semibold text-slate-450 dark:text-slate-500">
                  <th className="p-4">Date</th>
                  <th className="p-4">Roll ID</th>
                  <th className="p-4">Student Name</th>
                  <th className="p-4">Subject</th>
                  <th className="p-4">Class</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-sm">
                {history.map((record) => {
                  const statusColors = {
                    Present: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 dark:text-emerald-400',
                    Absent: 'text-rose-600 bg-rose-50 dark:bg-rose-500/10 dark:text-rose-450',
                    Late: 'text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-450',
                    Excused: 'text-blue-605 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-400',
                  };
                  return (
                    <tr key={record._id} className="text-slate-750 dark:text-slate-300">
                      <td className="p-4">
                        {new Date(record.date).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="p-4 font-semibold tracking-wider text-xs">{record.student?.studentId}</td>
                      <td className="p-4 font-medium">{record.student?.user?.name}</td>
                      <td className="p-4">
                        {record.subject ? `${record.subject.name} (${record.subject.code})` : 'N/A'}
                      </td>
                      <td className="p-4">{record.class?.name}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${statusColors[record.status]}`}>
                          {record.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center">
                          <button
                            onClick={() => handleOpenEditModal(record)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors"
                            title="Edit Record"
                          >
                            <Edit2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Lists Card */}
          <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-850">
            {history.map((record) => {
              const statusColors = {
                Present: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 dark:text-emerald-400',
                Absent: 'text-rose-600 bg-rose-50 dark:bg-rose-500/10 dark:text-rose-455',
                Late: 'text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-455',
                Excused: 'text-blue-605 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-400',
              };
              return (
                <div key={record._id} className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-semibold text-slate-400">
                        {new Date(record.date).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-205">
                        {record.student?.user?.name}
                      </h4>
                      <span className="text-[9px] font-semibold text-slate-450 tracking-wider">
                        ROLL: {record.student?.studentId}
                      </span>
                    </div>
                    <button
                      onClick={() => handleOpenEditModal(record)}
                      className="p-2 text-slate-400 hover:text-brand-500"
                    >
                      <Edit2 size={14} />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-500">
                    <p>Subject: <span className="font-semibold text-slate-700 dark:text-slate-350">{record.subject?.code}</span></p>
                    <p>Class: <span className="font-semibold text-slate-700 dark:text-slate-350">{record.class?.name}</span></p>
                  </div>
                  <div className="pt-1">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${statusColors[record.status]}`}>
                      {record.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <EmptyState
          title="No history logs found"
          description="Adjust your search criteria or select different class sections."
        />
      )}

      {/* Edit Record Status Modal */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-2xl w-full max-w-sm shadow-glass">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-850 dark:text-slate-105">
                Edit Student Status
              </h3>
              <button
                onClick={() => setEditModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-855"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdateStatusSubmit} className="p-5 space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-450 uppercase font-semibold">Student</span>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  {editingRecord?.student?.user?.name}
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-650 dark:text-slate-400">
                  Select Attendance Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-850 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-700 dark:text-slate-350 pr-8 appearance-none"
                >
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Late">Late</option>
                  <option value="Excused">Excused</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl text-sm font-semibold text-slate-650 dark:text-slate-450"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-4 py-2 bg-brand-600 text-white font-semibold rounded-xl text-sm hover:bg-brand-700 disabled:opacity-50"
                >
                  {savingEdit ? 'Updating...' : 'Save Change'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default ViewAttendanceHistory;
