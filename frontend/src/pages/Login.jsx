import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';
import { useToast } from '../components/Common/Toast.jsx';
import axios from 'axios';
import { Lock, Mail, Loader2, Sparkles } from 'lucide-react';

const loginFormSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const Login = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [seeding, setSeeding] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginFormSchema),
  });

  // Redirect back to original route or role dashboard
  const redirectAfterLogin = (role) => {
    const from = location.state?.from?.pathname;
    if (from) {
      navigate(from, { replace: true });
      return;
    }

    const dashboards = {
      Admin: '/admin/dashboard',
      Teacher: '/teacher/dashboard',
      Student: '/student/dashboard',
    };
    navigate(dashboards[role] || '/', { replace: true });
  };

  const onSubmit = async (formData) => {
    const result = await login(formData.email, formData.password);
    if (result.success) {
      showToast('Logged in successfully', 'success');
      
      // Load me details to find user role
      try {
        const checkRes = await axios.get(
          (import.meta.env.VITE_API_URL || 'http://localhost:5000/api') + '/auth/me',
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
            },
          }
        );
        if (checkRes.data.success) {
          redirectAfterLogin(checkRes.data.user.role);
        }
      } catch (err) {
        navigate('/');
      }
    } else {
      showToast(result.message, 'error');
    }
  };

  // Seed default admin endpoint
  const handleSeedAdmin = async () => {
    setSeeding(true);
    try {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const res = await axios.post(`${baseUrl}/auth/setup-admin`);
      if (res.data.success) {
        showToast('Default admin seeded: admin@school.com / admin123', 'success');
      }
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Admin seeding failed (likely already seeded)',
        'info'
      );
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 transition-colors duration-300 relative overflow-hidden">
      {/* Premium decorative backgrounds */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-brand-500/10 blur-[120px] animate-pulse-slow" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-500/5 blur-[120px]" />

      <div className="w-full max-w-md z-10 space-y-6">
        {/* Brand Logo */}
        <div className="flex flex-col items-center text-center">
          <div className="h-12 w-12 rounded-2xl bg-brand-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-brand-500/20 mb-3">
            A
          </div>
          <h2 className="text-xl font-bold text-slate-850 dark:text-slate-100">
            Attendance Portal
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            Log in to manage profiles, registers, and timetables.
          </p>
        </div>

        {/* Login Card */}
        <div className="glass-panel rounded-3xl p-6 md:p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-450 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-405" size={16} />
                <input
                  type="email"
                  {...register('email')}
                  placeholder="name@school.com"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-2xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-200"
                />
              </div>
              {errors.email && (
                <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-450 mb-1.5">
                Security Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-405" size={16} />
                <input
                  type="password"
                  {...register('password')}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-850 rounded-2xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-200"
                />
              </div>
              {errors.password && (
                <p className="text-xs text-rose-500 mt-1">{errors.password.message}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 text-sm disabled:opacity-50 transition-all shadow-md shadow-brand-500/10 mt-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" size={16} />
                  Authenticating...
                </>
              ) : (
                'Sign In to Account'
              )}
            </button>
          </form>

          {/* Seed admin helper link */}
          <div className="mt-6 border-t border-slate-100 dark:border-slate-850/50 pt-4 flex flex-col items-center">
            <button
              onClick={handleSeedAdmin}
              disabled={seeding}
              className="text-[11px] font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <Sparkles size={12} />
              {seeding ? 'Seeding Default Admin...' : 'Seed system with default Admin account'}
            </button>
            <span className="text-[10px] text-slate-400 mt-1 block">
              Default credentials: admin@school.com / admin123
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Login;
