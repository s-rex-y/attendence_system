import React, { useEffect, useState } from 'react';
import dataService from '../services/dataService.js';
import LoadingSpinner from '../components/Common/LoadingSpinner.jsx';
import {
  Users,
  GraduationCap,
  BookOpen,
  Layers,
  ClipboardCheck,
  Building,
  TrendingUp,
} from 'lucide-react';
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

export const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await dataService.getAdminDashboard();
        if (res.success) {
          setData(res);
        }
      } catch (err) {
        setError('Failed to load admin dashboard statistics');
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
  const recentActivity = data?.recentActivity || [];
  const deptChartData = data?.deptChartData || [];

  // Theme colors matching premium scheme
  const COLORS = ['#4d72ff', '#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6'];

  const statsCards = [
    { label: 'Students Registered', value: stats.students, icon: GraduationCap, color: 'text-indigo-500 bg-indigo-500/10' },
    { label: 'Academic Staff', value: stats.teachers, icon: Users, color: 'text-emerald-500 bg-emerald-500/10' },
    { label: 'Course Classes', value: stats.classes, icon: Layers, color: 'text-blue-500 bg-blue-500/10' },
    { label: 'Active Subjects', value: stats.subjects, icon: BookOpen, color: 'text-amber-500 bg-amber-500/10' },
    { label: 'Departments', value: stats.departments, icon: Building, color: 'text-rose-500 bg-rose-500/10' },
    { label: 'Overall Attendance', value: `${stats.overallAttendance}%`, icon: TrendingUp, color: 'text-violet-500 bg-violet-500/10' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Title */}
      <div>
        <h2 className="text-2xl font-bold text-slate-850 dark:text-slate-100">
          Admin Dashboard
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          System health status and general analytics overview.
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statsCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={i}
              className="glass-card rounded-2xl p-5 flex items-center gap-4 transition-transform hover:-translate-y-0.5 duration-200"
            >
              <div className={`p-3.5 rounded-xl ${card.color}`}>
                <Icon size={24} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-450 dark:text-slate-500 uppercase tracking-wide">
                  {card.label}
                </p>
                <h3 className="text-2xl font-bold text-slate-850 dark:text-slate-105 mt-0.5">
                  {card.value}
                </h3>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts & Graphs Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department chart (2/3 width on wide screens) */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-5">
          <h3 className="text-md font-bold text-slate-800 dark:text-slate-100 mb-4">
            Student Distribution by Department
          </h3>
          <div className="h-72 w-full">
            {deptChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptChartData} barSize={40}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                    cursor={{ fill: 'transparent' }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {deptChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400 text-sm">
                No department data available
              </div>
            )}
          </div>
        </div>

        {/* Quick action shortcuts */}
        <div className="glass-card rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-md font-bold text-slate-800 dark:text-slate-100 mb-4">
              Quick Admin Actions
            </h3>
            <div className="grid grid-cols-1 gap-2">
              <a
                href="/admin/students"
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 hover:bg-brand-500/10 hover:border-brand-500/20 transition-all font-semibold text-slate-700 dark:text-slate-350 hover:text-brand-600 dark:hover:text-brand-400 text-sm"
              >
                <GraduationCap size={18} />
                Manage Student Profiles
              </a>
              <a
                href="/admin/teachers"
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 hover:bg-brand-500/10 hover:border-brand-500/20 transition-all font-semibold text-slate-700 dark:text-slate-350 hover:text-brand-600 dark:hover:text-brand-400 text-sm"
              >
                <Users size={18} />
                Manage Teaching Staff
              </a>
              <a
                href="/admin/classes"
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 hover:bg-brand-500/10 hover:border-brand-500/20 transition-all font-semibold text-slate-700 dark:text-slate-350 hover:text-brand-600 dark:hover:text-brand-400 text-sm"
              >
                <Layers size={18} />
                Configure Class Semesters
              </a>
              <a
                href="/admin/subjects"
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 hover:bg-brand-500/10 hover:border-brand-500/20 transition-all font-semibold text-slate-700 dark:text-slate-350 hover:text-brand-600 dark:hover:text-brand-400 text-sm"
              >
                <BookOpen size={18} />
                Configure Courses & Subjects
              </a>
            </div>
          </div>
          <div className="mt-6 border-t border-slate-100 dark:border-slate-850 pt-4 text-center">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
              Secure Admin Console
            </span>
          </div>
        </div>
      </div>

      {/* Recent Attendance Activity */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-md font-bold text-slate-800 dark:text-slate-100">
            Recent Attendance Mark Activity
          </h3>
          <ClipboardCheck className="text-slate-400" size={18} />
        </div>
        
        <div className="overflow-x-auto no-scrollbar">
          {recentActivity.length > 0 ? (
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
                {recentActivity.map((record) => {
                  const statusColors = {
                    Present: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 dark:text-emerald-400',
                    Absent: 'text-rose-600 bg-rose-50 dark:bg-rose-500/10 dark:text-rose-450',
                    Late: 'text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-450',
                    Excused: 'text-blue-605 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-400',
                  };
                  return (
                    <tr key={record._id} className="text-slate-750 dark:text-slate-300">
                      <td className="py-3">
                        {new Date(record.date).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3 font-medium">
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
            <div className="py-8 text-center text-slate-400 text-sm">
              No recent activity recorded
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default AdminDashboard;
