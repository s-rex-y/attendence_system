import React from 'react';
import { NavLink } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';
import {
  LayoutDashboard,
  ClipboardCheck,
  History,
  GraduationCap,
  Users,
  Layers,
  Settings,
} from 'lucide-react';

export const BottomNav = () => {
  const { user } = useAuth();

  if (!user) return null;

  const linksByRole = {
    Admin: [
      { path: '/admin/dashboard', label: 'Home', icon: LayoutDashboard },
      { path: '/admin/students', label: 'Students', icon: GraduationCap },
      { path: '/admin/teachers', label: 'Teachers', icon: Users },
      { path: '/admin/classes', label: 'Classes', icon: Layers },
    ],
    Teacher: [
      { path: '/teacher/dashboard', label: 'Home', icon: LayoutDashboard },
      { path: '/teacher/mark', label: 'Mark', icon: ClipboardCheck },
      { path: '/teacher/history', label: 'History', icon: History },
    ],
    Student: [
      { path: '/student/dashboard', label: 'Home', icon: LayoutDashboard },
      { path: '/student/profile', label: 'Profile', icon: Settings },
    ],
  };

  const currentLinks = linksByRole[user.role] || [];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 dark:bg-slate-900/95 border-t border-slate-200/60 dark:border-slate-800/60 backdrop-blur-md flex items-center justify-around z-40 pb-safe shadow-lg px-2">
      {currentLinks.map((link) => {
        const Icon = link.icon;
        return (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center flex-1 gap-1 text-[10px] font-semibold transition-all h-full ${
                isActive
                  ? 'text-brand-600 dark:text-brand-400'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`
            }
          >
            <Icon size={18} />
            {link.label}
          </NavLink>
        );
      })}
    </nav>
  );
};
export default BottomNav;
