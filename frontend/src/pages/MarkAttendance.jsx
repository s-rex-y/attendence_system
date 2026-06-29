import React, { useEffect, useState } from 'react';
import dataService from '../services/dataService.js';
import { useToast } from '../components/Common/Toast.jsx';
import LoadingSpinner from '../components/Common/LoadingSpinner.jsx';
import EmptyState from '../components/Common/EmptyState.jsx';
import { Check, Calendar, ClipboardCheck } from 'lucide-react';

export const MarkAttendance = () => {
  const { showToast } = useToast();
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectObj, setSelectedSubjectObj] = useState(null);
  
  // Roster inputs
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Students & marking states
  const [students, setStudents] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState({}); // { studentId: 'Present'|'Absent'|'Late'|'Excused' }
  const [fetchingRoster, setFetchingRoster] = useState(false);
  const [savingAttendance, setSavingAttendance] = useState(false);

  useEffect(() => {
    const fetchTeacherMetadata = async () => {
      try {
        const res = await dataService.getTeacherClassesAndSubjects();
        if (res.success) {
          setSubjects(res.data);
        }
      } catch (err) {
        showToast('Failed to load assigned subjects', 'error');
      }
    };
    fetchTeacherMetadata();
  }, []);

  // Update selected subject details when dropdown changes
  const handleSubjectChange = (e) => {
    const val = e.target.value;
    setSelectedSubjectId(val);
    const found = subjects.find((s) => s.id === val);
    setSelectedSubjectObj(found || null);
    setSelectedSection(''); // Reset section
    setStudents([]); // Clear roster
  };

  const handleFetchRoster = async () => {
    if (!selectedSubjectId || !selectedSection || !date) {
      showToast('Please select subject, section, and date', 'error');
      return;
    }

    setFetchingRoster(true);
    try {
      const res = await dataService.getStudentsForAttendance(
        selectedSubjectObj.classId,
        selectedSection
      );
      if (res.success) {
        setStudents(res.data);
        
        // Initialise all students as "Present" by default
        const initialRecords = {};
        res.data.forEach((student) => {
          initialRecords[student._id] = 'Present';
        });
        setAttendanceRecords(initialRecords);
      }
    } catch (err) {
      showToast('Failed to load class student roster', 'error');
    } finally {
      setFetchingRoster(false);
    }
  };

  const handleStatusChange = (studentId, status) => {
    setAttendanceRecords((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const handleMarkAll = (status) => {
    const updated = {};
    students.forEach((student) => {
      updated[student._id] = status;
    });
    setAttendanceRecords(updated);
  };

  const handleSaveAttendance = async () => {
    setSavingAttendance(true);
    
    // Format records array for API
    const records = Object.keys(attendanceRecords).map((studentId) => ({
      student: studentId,
      status: attendanceRecords[studentId],
    }));

    const payload = {
      date,
      class: selectedSubjectObj.classId,
      subject: selectedSubjectId,
      records,
    };

    try {
      const res = await dataService.markAttendance(payload);
      if (res.success) {
        showToast(`Attendance marked successfully for ${records.length} students`, 'success');
        setStudents([]); // Clear roster
        setSelectedSubjectId('');
        setSelectedSection('');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit attendance roster', 'error');
    } finally {
      setSavingAttendance(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-850 dark:text-slate-100">
          Mark Daily Attendance
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Select class parameters to load the student roster and check statuses.
        </p>
      </div>

      {/* Roster Selection Form */}
      <div className="glass-card rounded-2xl p-5 flex flex-col md:flex-row gap-4 items-end">
        {/* Subject */}
        <div className="flex-1 w-full space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Subject & Class
          </label>
          <select
            value={selectedSubjectId}
            onChange={handleSubjectChange}
            className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-850 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-700 dark:text-slate-350 pr-8 appearance-none"
          >
            <option value="">Select Subject...</option>
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name} ({sub.className})
              </option>
            ))}
          </select>
        </div>

        {/* Section */}
        <div className="flex-1 w-full space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Section
          </label>
          <select
            value={selectedSection}
            onChange={(e) => {
              setSelectedSection(e.target.value);
              setStudents([]);
            }}
            disabled={!selectedSubjectObj}
            className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-855 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-700 dark:text-slate-350 pr-8 appearance-none disabled:opacity-50"
          >
            <option value="">Select Section...</option>
            {selectedSubjectObj?.sections.map((sec) => (
              <option key={sec} value={sec}>
                Section {sec}
              </option>
            ))}
          </select>
        </div>

        {/* Date */}
        <div className="flex-1 w-full space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setStudents([]);
            }}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-750 dark:text-slate-200"
          />
        </div>

        {/* Action Button */}
        <button
          onClick={handleFetchRoster}
          disabled={!selectedSubjectId || !selectedSection}
          className="w-full md:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-2.5 text-sm disabled:opacity-50 transition-all shadow-md shadow-brand-500/10 shrink-0"
        >
          Load Roster
        </button>
      </div>

      {/* Student Roster List */}
      {fetchingRoster ? (
        <LoadingSpinner />
      ) : students.length > 0 ? (
        <div className="space-y-4">
          {/* Roster Controls */}
          <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-center gap-3">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total Students: <span className="font-bold text-slate-800 dark:text-slate-200">{students.length}</span>
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => handleMarkAll('Present')}
                className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-450 rounded-lg text-xs font-bold transition-colors"
              >
                Mark All Present
              </button>
              <button
                onClick={() => handleMarkAll('Absent')}
                className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-450 rounded-lg text-xs font-bold transition-colors"
              >
                Mark All Absent
              </button>
            </div>
          </div>

          {/* Roster Grid / Table */}
          <div className="glass-card rounded-2xl overflow-hidden">
            {/* Desktop Table View */}
            <div className="hidden sm:block">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-850 text-xs font-semibold text-slate-450 dark:text-slate-500">
                    <th className="p-4">Roll No</th>
                    <th className="p-4">Student Name</th>
                    <th className="p-4 text-center">Attendance Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-sm">
                  {students.map((student) => {
                    const currentStatus = attendanceRecords[student._id];
                    return (
                      <tr key={student._id} className="text-slate-700 dark:text-slate-300">
                        <td className="p-4 font-semibold tracking-wider text-xs">{student.studentId}</td>
                        <td className="p-4 flex items-center gap-3">
                          {student.user?.profilePicture ? (
                            <img
                              src={student.user.profilePicture}
                              alt=""
                              className="h-8 w-8 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="h-8 w-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-655 flex items-center justify-center font-bold text-xs">
                              {student.user?.name?.charAt(0)}
                            </div>
                          )}
                          <span className="font-semibold text-slate-805 dark:text-slate-205">{student.user?.name}</span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-2">
                            {['Present', 'Absent', 'Late', 'Excused'].map((status) => (
                              <button
                                key={status}
                                onClick={() => handleStatusChange(student._id, status)}
                                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                                  currentStatus === status
                                    ? status === 'Present'
                                      ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm'
                                      : status === 'Absent'
                                      ? 'bg-rose-500 border-rose-500 text-white shadow-sm'
                                      : status === 'Late'
                                      ? 'bg-amber-400 border-amber-400 text-slate-900 shadow-sm'
                                      : 'bg-blue-500 border-blue-500 text-white shadow-sm'
                                    : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-850'
                                }`}
                              >
                                {status}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile List View */}
            <div className="sm:hidden divide-y divide-slate-100 dark:divide-slate-850">
              {students.map((student) => {
                const currentStatus = attendanceRecords[student._id];
                return (
                  <div key={student._id} className="p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      {student.user?.profilePicture ? (
                        <img
                          src={student.user.profilePicture}
                          alt=""
                          className="h-8 w-8 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-lg bg-slate-100 dark:bg-slate-850 text-slate-655 flex items-center justify-center font-bold text-xs">
                          {student.user?.name?.charAt(0)}
                        </div>
                      )}
                      <div>
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                          {student.user?.name}
                        </h4>
                        <span className="text-[10px] text-slate-400 tracking-wider">
                          ROLL: {student.studentId}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-1.5">
                      {['Present', 'Absent', 'Late', 'Excused'].map((status) => (
                        <button
                          key={status}
                          onClick={() => handleStatusChange(student._id, status)}
                          className={`py-2 rounded-xl text-[10px] font-bold border transition-all ${
                            currentStatus === status
                              ? status === 'Present'
                                ? 'bg-emerald-500 border-emerald-500 text-white'
                                : status === 'Absent'
                                ? 'bg-rose-500 border-rose-500 text-white'
                                : status === 'Late'
                                ? 'bg-amber-400 border-amber-400 text-slate-900'
                                : 'bg-blue-500 border-blue-500 text-white'
                              : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-850'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Submit Attendance */}
          <div className="flex justify-end pt-4">
            <button
              onClick={handleSaveAttendance}
              disabled={savingAttendance}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold px-6 py-3 text-sm disabled:opacity-50 transition-all shadow-md shadow-brand-500/10"
            >
              {savingAttendance ? (
                'Saving...'
              ) : (
                <>
                  <Check size={18} />
                  Submit Attendance Roster
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        <EmptyState
          title="No roster loaded"
          description="Configure the subject, section, and date, then click Load Roster to populate students."
          icon={ClipboardCheck}
        />
      )}
    </div>
  );
};
export default MarkAttendance;
