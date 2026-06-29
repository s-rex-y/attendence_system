import React, { useState } from 'react';
import Sidebar from './Sidebar.jsx';
import Navbar from './Navbar.jsx';
import BottomNav from './BottomNav.jsx';
import useAuth from '../../hooks/useAuth.js';
import { motion, AnimatePresence } from 'framer-motion';
import { X, LogOut } from 'lucide-react';

export const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  if (!user) {
    return <main className="min-h-screen">{children}</main>;
  }

  // Define mobile drawer links
  const linksByRole = {
    Admin: [
      { path: '/admin/dashboard', label: 'Dashboard' },
      { path: '/admin/students', label: 'Students' },
      { path: '/admin/teachers', label: 'Teachers' },
      { path: '/admin/classes', label: 'Classes' },
      { path: '/admin/subjects', label: 'Subjects' },
    ],
    Teacher: [
      { path: '/teacher/dashboard', label: 'Dashboard' },
      { path: '/teacher/mark', label: 'Mark Attendance' },
      { path: '/teacher/history', label: 'History & Logs' },
    ],
    Student: [
      { path: '/student/dashboard', label: 'Dashboard' },
      { path: '/student/profile', label: 'My Profile' },
    ],
  };

  const currentLinks = linksByRole[user.role] || [];

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar onMenuClick={() => setMobileDrawerOpen(true)} />
        
        {/* Scrollable Container with Mobile padding offsets */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6 max-w-7xl w-full mx-auto">
          {children}
        </main>

        {/* Mobile bottom nav spacer */}
        <BottomNav />
      </div>

      {/* Mobile Drawer Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <>
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm md:hidden"
            />
            
            {/* Side Drawer */}
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 bottom-0 left-0 w-72 max-w-[85vw] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-50 p-6 flex flex-col md:hidden"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold">
                    A
                  </div>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    Menu
                  </span>
                </div>
                <button
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-105"
                >
                  <X size={20} />
                </button>
              </div>

              <nav className="flex flex-col gap-2">
                {currentLinks.map((link) => (
                  <a
                    key={link.path}
                    href={link.path}
                    onClick={() => setMobileDrawerOpen(false)}
                    className="px-4 py-3 rounded-xl text-sm font-medium text-slate-650 hover:bg-slate-100 dark:text-slate-350 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-slate-200"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>

              <div className="mt-auto border-t border-slate-100 dark:border-slate-850 pt-4">
                <button
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    logout();
                  }}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-semibold text-rose-500 hover:bg-rose-550/10 transition-all text-left"
                >
                  <LogOut size={18} />
                  Sign Out
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
export default Layout;
