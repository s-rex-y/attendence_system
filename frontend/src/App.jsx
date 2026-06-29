import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Context Providers
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { ToastProvider } from './components/Common/Toast.jsx';

// Components & Layout
import ProtectedRoute from './components/Common/ProtectedRoute.jsx';
import Layout from './components/layout/Layout.jsx';

// Pages
import Login from './pages/Login.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import ManageStudents from './pages/ManageStudents.jsx';
import ManageTeachers from './pages/ManageTeachers.jsx';
import ManageClasses from './pages/ManageClasses.jsx';
import ManageSubjects from './pages/ManageSubjects.jsx';
import CreateTimetable from './pages/CreateTimetable.jsx';

import TeacherDashboard from './pages/TeacherDashboard.jsx';
import MarkAttendance from './pages/MarkAttendance.jsx';
import ViewAttendanceHistory from './pages/ViewAttendanceHistory.jsx';

import StudentDashboard from './pages/StudentDashboard.jsx';
import ProfileSettings from './pages/ProfileSettings.jsx';

// Setup TanStack React Query Client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<Login />} />

                {/* Role Protected Spaces inside Layout */}
                <Route
                  path="/*"
                  element={
                    <Layout>
                      <Routes>
                        {/* Admin Route Scopes */}
                        <Route
                          path="admin/dashboard"
                          element={
                            <ProtectedRoute allowedRoles={['Admin']}>
                              <AdminDashboard />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="admin/students"
                          element={
                            <ProtectedRoute allowedRoles={['Admin']}>
                              <ManageStudents />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="admin/teachers"
                          element={
                            <ProtectedRoute allowedRoles={['Admin']}>
                              <ManageTeachers />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="admin/classes"
                          element={
                            <ProtectedRoute allowedRoles={['Admin']}>
                              <ManageClasses />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="admin/subjects"
                          element={
                            <ProtectedRoute allowedRoles={['Admin']}>
                              <ManageSubjects />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="admin/timetable"
                          element={
                            <ProtectedRoute allowedRoles={['Admin']}>
                              <CreateTimetable />
                            </ProtectedRoute>
                          }
                        />

                        {/* Teacher Route Scopes */}
                        <Route
                          path="teacher/dashboard"
                          element={
                            <ProtectedRoute allowedRoles={['Teacher']}>
                              <TeacherDashboard />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="teacher/mark"
                          element={
                            <ProtectedRoute allowedRoles={['Teacher']}>
                              <MarkAttendance />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="teacher/history"
                          element={
                            <ProtectedRoute allowedRoles={['Teacher']}>
                              <ViewAttendanceHistory />
                            </ProtectedRoute>
                          }
                        />

                        {/* Student Route Scopes */}
                        <Route
                          path="student/dashboard"
                          element={
                            <ProtectedRoute allowedRoles={['Student']}>
                              <StudentDashboard />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="student/profile"
                          element={
                            <ProtectedRoute allowedRoles={['Student']}>
                              <ProfileSettings />
                            </ProtectedRoute>
                          }
                        />

                        {/* Home / Root Handler: Redirects based on role */}
                        <Route path="" element={<RootRedirect />} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                      </Routes>
                    </Layout>
                  }
                />
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

// Root Redirect helper to map roles to specific spaces
const RootRedirect = () => {
  const token = localStorage.getItem('accessToken');
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Parse JWT token manually to resolve role
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(window.atob(base64));
    
    const dashboardRoutes = {
      Admin: '/admin/dashboard',
      Teacher: '/teacher/dashboard',
      Student: '/student/dashboard',
    };
    
    return <Navigate to={dashboardRoutes[payload.role] || '/login'} replace />;
  } catch (error) {
    return <Navigate to="/login" replace />;
  }
};

export default App;
