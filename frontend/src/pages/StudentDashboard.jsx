import React, { useEffect, useState } from 'react';
import dataService from '../services/dataService.js';
import LoadingSpinner from '../components/Common/LoadingSpinner.jsx';
import Heatmap from '../components/ui/Heatmap.jsx';
import { useToast } from '../components/Common/Toast.jsx';
import { Calendar, Award, FileText, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

export const StudentDashboard = () => {
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    try {
      const res = await dataService.getStudentDashboard();
      if (res.success) {
        setData(res);
      }
    } catch (err) {
      setError('Failed to load student dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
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
  const subjectStats = data?.subjectStats || [];
  const calendarData = data?.calendarData || [];

  const handleDownloadPDFReport = () => {
    try {
      const doc = new jsPDF();

      // Document Header
      doc.setFontSize(18);
      doc.setTextColor(15, 23, 42);
      doc.text('Student Attendance Summary Report', 14, 20);

      doc.setFontSize(10);
      doc.setTextColor(148, 163, 184);
      doc.text(`Generated on: ${new Date().toLocaleDateString()} | Overall Percentage: ${stats.percentage}%`, 14, 26);

      doc.setDrawColor(226, 232, 240);
      doc.line(14, 28, 196, 28);

      // Brief summary blocks
      doc.setFontSize(11);
      doc.setTextColor(51, 65, 85);
      doc.text(`Total Classes Held: ${stats.totalClasses}`, 14, 36);
      doc.text(`Total Classes Attended: ${stats.attended}`, 14, 42);
      doc.text(`Total Classes Missed: ${stats.absent}`, 14, 48);

      const tableColumn = ['Subject Code', 'Subject Name', 'Total Classes', 'Attended', 'Missed', 'Percentage'];
      const tableRows = subjectStats.map((sub) => [
        sub.code,
        sub.name,
        sub.totalClasses,
        sub.attended,
        sub.missed,
        `${sub.rate}%`,
      ]);

      doc.autoTable({
        head: [tableColumn],
        body: tableRows,
        startY: 56,
        theme: 'grid',
        headStyles: { fillColor: [77, 114, 255] },
        styles: { fontSize: 9, font: 'helvetica' },
      });

      doc.save(`attendance_report_${Date.now()}.pdf`);
      showToast('PDF report downloaded successfully', 'success');
    } catch (err) {
      showToast('Failed to generate PDF report', 'error');
    }
  };

  // Select color indicators based on attendance percentage
  const getProgressColor = (rate) => {
    if (rate >= 80) return 'bg-emerald-500';
    if (rate >= 75) return 'bg-brand-500';
    if (rate >= 60) return 'bg-amber-400';
    return 'bg-rose-500';
  };

  return (
    <div className="space-y-6">
      {/* Header with PDF download CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-850 dark:text-slate-100">
            Student Attendance Portal
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Check your dashboard overview, subject ratios, and daily logs.
          </p>
        </div>
        <button
          onClick={handleDownloadPDFReport}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-brand-500/10 self-start sm:self-auto transition-all"
        >
          <FileText size={16} />
          Download Attendance Report
        </button>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Attendance Percentage */}
        <div className="glass-card rounded-2xl p-5 flex items-center gap-4 relative overflow-hidden">
          <div className="p-3.5 rounded-xl text-brand-600 bg-brand-500/10 z-10">
            <Award size={24} />
          </div>
          <div className="z-10">
            <p className="text-xs font-semibold text-slate-450 dark:text-slate-500 uppercase tracking-wide">
              Attendance Ratio
            </p>
            <h3 className="text-2xl font-bold text-slate-855 dark:text-slate-105 mt-0.5">
              {stats.percentage}%
            </h3>
          </div>
          {/* subtle decorative background indicator */}
          <div className="absolute right-0 bottom-0 h-16 w-16 bg-brand-500/5 rounded-full translate-x-4 translate-y-4" />
        </div>

        {/* Classes Attended */}
        <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
          <div className="p-3.5 rounded-xl text-emerald-500 bg-emerald-500/10">
            <CheckCircle size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-450 dark:text-slate-500 uppercase tracking-wide">
              Classes Attended
            </p>
            <h3 className="text-2xl font-bold text-slate-855 dark:text-slate-105 mt-0.5">
              {stats.attended} / {stats.totalClasses}
            </h3>
          </div>
        </div>

        {/* Classes Missed */}
        <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
          <div className="p-3.5 rounded-xl text-rose-500 bg-rose-500/10">
            <AlertCircle size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-450 dark:text-slate-500 uppercase tracking-wide">
              Classes Missed
            </p>
            <h3 className="text-2xl font-bold text-slate-850 dark:text-slate-105 mt-0.5">
              {stats.absent}
            </h3>
          </div>
        </div>

        {/* Late / Excused Classes */}
        <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
          <div className="p-3.5 rounded-xl text-amber-500 bg-amber-500/10">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-455 dark:text-slate-500 uppercase tracking-wide">
              Late & Excused
            </p>
            <h3 className="text-2xl font-bold text-slate-850 dark:text-slate-105 mt-0.5">
              {stats.late + stats.excused}
            </h3>
          </div>
        </div>
      </div>

      {/* GitHub Style Heatmap Grid */}
      <div className="glass-card rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Calendar size={18} className="text-brand-500" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Daily Attendance Heatmap (Past 6 Months)
          </h3>
        </div>
        <Heatmap calendarData={calendarData} />
      </div>

      {/* Subject-Wise Attendance Detail Cards */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="text-sm font-bold text-slate-805 dark:text-slate-100 mb-5">
          Subject-wise Attendance Ratios
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {subjectStats.length > 0 ? (
            subjectStats.map((subject) => (
              <div key={subject.id} className="space-y-2">
                <div className="flex justify-between items-end">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 leading-none">
                      {subject.name}
                    </h4>
                    <span className="text-[10px] font-semibold text-slate-400 mt-1 block">
                      {subject.code}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-205">
                      {subject.rate}%
                    </span>
                    <span className="text-[10px] text-slate-450 dark:text-slate-500 block mt-0.5">
                      Attended: {subject.attended} / {subject.totalClasses}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${getProgressColor(
                      subject.rate
                    )}`}
                    style={{ width: `${subject.rate}%` }}
                  />
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-2 py-8 text-center text-slate-450 text-sm">
              No subject-wise attendance logs recorded
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default StudentDashboard;
