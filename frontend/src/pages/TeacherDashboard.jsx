import React, { useEffect, useState } from 'react';
import dataService from '../services/dataService.js';
import LoadingSpinner from '../components/Common/LoadingSpinner.jsx';
import { BookOpen, Users, ClipboardCheck, History, Calendar } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

export const TeacherDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await dataService.getTeacherDashboard();
        if (res.success) {
          setData(res);
        }
      } catch (err) {
        setError('Failed to load teacher dashboard statistics');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) {
    return (
      <div className="p-6 text-center text-rose-500 font-semibold bg-rose-500/10 rounded-2xl border border-rose-500/20">
        {error}
      </div>
    );
  }

  const stats = data?.stats || {};
  const recentAttendance = data?.recentAttendance || [];
  const subjectStats = data?.subjectStats || [];

  const COLORS = ['#4d72ff', '#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-850 dark:text-slate-100">
          Teacher Dashboard
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Monitor your classes, check stats, and mark daily attendance rosters.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
          <div className="p-3.5 rounded-xl text-brand-600 bg-brand-500/10">
            <BookOpen size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-450 dark:text-slate-500 uppercase tracking-wide">
              Assigned Subjects
            </p>
            <h3 className="text-2xl font-bold text-slate-850 dark:text-slate-105 mt-0.5">
              {stats.subjectsCount}
            </h3>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
          <div className="p-3.5 rounded-xl text-emerald-500 bg-emerald-500/10">
            <Users size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-450 dark:text-slate-500 uppercase tracking-wide">
              Total Students
            </p>
            <h3 className="text-2xl font-bold text-slate-855 dark:text-slate-105 mt-0.5">
              {stats.studentsCount}
            </h3>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 flex flex-col justify-center">
          <div className="flex gap-2">
            <a
              href="/teacher/mark"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-brand-600 text-white rounded-xl text-xs font-semibold hover:bg-brand-700 transition-all shadow-md shadow-brand-500/10"
            >
              <ClipboardCheck size={14} />
              Mark Attendance
            </a>
            <a
              href="/teacher/history"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 border border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl text-xs font-semibold text-slate-650 dark:text-slate-400"
            >
              <History size={14} />
              View Logs
            </a>
          </div>
        </div>
      </div>

      {/* Analytics Chart */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="text-md font-bold text-slate-800 dark:text-slate-100 mb-4">
          Class Attendance Rates by Subject
        </h3>
        <div className="h-72 w-full">
          {subjectStats.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectStats} barSize={35}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                <XAxis dataKey="code" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 100]}
                  tickFormatter={(val) => `${val}%`}
                />
                <Tooltip
                  formatter={(value) => [`${value}%`, 'Average Attendance']}
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  cursor={{ fill: 'transparent' }}
                />
                <Bar dataKey="attendanceRate" radius={[4, 4, 0, 0]}>
                  {subjectStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-slate-400 text-sm">
              No subject statistics available
            </div>
          )}
        </div>
      </div>

      {/* Recent Attendance Logs */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-md font-bold text-slate-800 dark:text-slate-100">
            Recent Attendance Roster Marked
          </h3>
          <ClipboardCheck className="text-slate-400" size={18} />
        </div>

        <div className="overflow-x-auto no-scrollbar">
          {recentAttendance.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-850 text-xs font-semibold text-slate-450 dark:text-slate-500">
                  <th className="py-2.5">Date</th>
                  <th className="py-2.5">Student</th>
                  <th className="py-2.5">Subject</th>
                  <th className="py-2.5">Class</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-sm">
                {recentAttendance.map((record) => {
                  const statusColors = {
                    Present: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 dark:text-emerald-400',
                    Absent: 'text-rose-600 bg-rose-50 dark:bg-rose-500/10 dark:text-rose-450',
                    Late: 'text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-450',
                    Excused: 'text-blue-605 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-400',
                  };
                  return (
                    <tr key={record._id} className="text-slate-705 dark:text-slate-300">
                      <td className="py-3">
                        {new Date(record.date).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3 font-semibold">
                        {record.student?.user?.name || 'N/A'}
                      </td>
                      <td className="py-3">
                        {record.subject ? `${record.subject.name} (${record.subject.code})` : 'N/A'}
                      </td>
                      <td className="py-3">{record.class?.name || 'N/A'}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColors[record.status]}`}>
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="py-8 text-center text-slate-450 text-sm">
              No logs marked yet. Go to Mark Attendance to start.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default TeacherDashboard;
