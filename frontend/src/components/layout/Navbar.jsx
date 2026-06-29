import React, { useState } from 'react';
import useAuth from '../../hooks/useAuth.js';
import useTheme from '../../hooks/useTheme.js';
import { Sun, Moon, Bell, Menu, User, Settings, LogOut, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  if (!user) return null;

  return (
    <header className="h-16 border-b border-slate-200/60 dark:border-slate-800/60 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md sticky top-0 z-30 px-4 md:px-6 flex items-center justify-between transition-colors duration-300">
      {/* Mobile Drawer Trigger */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="md:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-850 dark:text-slate-400"
        >
          <Menu size={20} />
        </button>
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 md:hidden">
          Attendance Portal
        </span>
      </div>

      <div className="ml-auto flex items-center gap-3">
        {/* Dark Mode Switcher */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-650 hover:bg-slate-100 dark:hover:bg-slate-850 dark:text-slate-400 transition-colors"
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications Icon */}
        <div className="relative">
          <button className="p-2 rounded-xl text-slate-650 hover:bg-slate-100 dark:hover:bg-slate-850 dark:text-slate-400 transition-colors">
            <Bell size={18} />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brand-500 ring-2 ring-white dark:ring-slate-900" />
          </button>
        </div>

        <div className="h-8 w-px bg-slate-200 dark:bg-slate-800 mx-1" />

        {/* User Dropdown */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-850 transition-colors text-left"
          >
            {user.profilePicture ? (
              <img
                src={user.profilePicture}
                alt={user.name}
                className="h-8 w-8 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-800"
              />
            ) : (
              <div className="h-8 w-8 rounded-lg bg-brand-500/10 text-brand-600 flex items-center justify-center font-bold text-sm">
                {user.name.charAt(0)}
              </div>
            )}
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-slate-850 dark:text-slate-200 leading-tight">
                {user.name}
              </p>
              <span className="text-[10px] text-slate-450 dark:text-slate-500 font-medium">
                {user.role}
              </span>
            </div>
            <ChevronDown size={14} className="text-slate-450 hidden sm:block" />
          </button>

          {/* Profile Dropdown Drawer */}
          <AnimatePresence>
            {dropdownOpen && (
              <>
                {/* Backdrop overlay to close dropdown */}
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setDropdownOpen(false)}
                />
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 shadow-glass dark:shadow-glass-dark z-20 overflow-hidden"
                >
                  <div className="px-4 py-3 bg-slate-50/50 dark:bg-slate-950/20 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-xs text-slate-450 dark:text-slate-500 font-medium">
                      Signed in as
                    </p>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {user.email}
                    </p>
                  </div>
                  <div className="p-1">
                    <a
                      href={user.role === 'Student' ? '/student/profile' : '#'}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-800 dark:hover:text-slate-200 rounded-xl transition-all"
                    >
                      <User size={16} />
                      My Profile
                    </a>
                  </div>
                  <div className="p-1 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        logout();
                      }}
                      className="flex items-center gap-2.5 w-full px-3 py-2 text-sm font-medium text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all text-left"
                    >
                      <LogOut size={16} />
                      Sign Out
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};
export default Navbar;
