import React from 'react';
import { NavLink } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Calendar,
  Layers,
  Settings,
  ClipboardCheck,
  History,
  LogOut,
} from 'lucide-react';

export const Sidebar = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  // Define links based on roles
  const linksByRole = {
    Admin: [
      { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/admin/students', label: 'Students', icon: GraduationCap },
      { path: '/admin/teachers', label: 'Teachers', icon: Users },
      { path: '/admin/classes', label: 'Classes', icon: Layers },
      { path: '/admin/subjects', label: 'Subjects', icon: BookOpen },
      { path: '/admin/timetable', label: 'Timetable', icon: Calendar },
    ],
    Teacher: [
      { path: '/teacher/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/teacher/mark', label: 'Mark Attendance', icon: ClipboardCheck },
      { path: '/teacher/history', label: 'History & Logs', icon: History },
    ],
    Student: [
      { path: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/student/profile', label: 'My Profile', icon: Settings },
    ],
  };

  const currentLinks = linksByRole[user.role] || [];

  return (
    <aside className="hidden md:flex flex-col w-64 shrink-0 h-screen sticky top-0 border-r border-slate-200/60 dark:border-slate-800/60 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md px-4 py-6 transition-all duration-300">
      {/* Brand Header */}
      <div className="flex items-center gap-2.5 px-3 mb-8">
        <div className="h-9 w-9 rounded-xl bg-brand-600 flex items-center justify-center text-white font-bold shadow-md shadow-brand-500/20 shrink-0">
          H
        </div>
        <div className="min-w-0">
          <h1 className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight truncate">
            Horizon Institute
          </h1>
          <p className="text-[9px] font-semibold text-slate-400 dark:text-slate-500 leading-none mt-0.5">
            of Technology
          </p>
          <span className="text-[9px] font-medium text-slate-450 dark:text-slate-550 block mt-1">
            {user.role} Space
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 flex flex-col gap-1">
        {currentLinks.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-slate-200'
                }`
              }
            >
              <Icon size={18} />
              {link.label}
            </NavLink>
          );
        })}
      </nav>

      {/* Logout Trigger */}
      <div className="mt-auto border-t border-slate-200/60 dark:border-slate-850 pt-4 flex flex-col gap-2">
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-rose-500 hover:bg-rose-500/10 transition-all text-left"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </aside>
  );
};
export default Sidebar;
