import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import useAuth from '../hooks/useAuth.js';
import useTheme from '../hooks/useTheme.js';
import { useToast } from '../components/Common/Toast.jsx';
import { Camera, Sun, Moon, Check, Key, User, ShieldAlert } from 'lucide-react';

const profileFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal('')),
  parentName: z.string().optional(),
  parentContact: z.string().optional(),
});

export const ProfileSettings = () => {
  const { user, updateProfile, uploadProfilePicture } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();

  const [uploading, setUploading] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      password: '',
      parentName: user?.parentName || '',
      parentContact: user?.parentContact || '',
    },
  });

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const res = await uploadProfilePicture(file);
      if (res.success) {
        showToast('Profile photo updated successfully', 'success');
      } else {
        showToast(res.message, 'error');
      }
    } catch (err) {
      showToast('Failed to upload image file', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleProfileSubmit = async (formData) => {
    setSavingProfile(true);
    const payload = { ...formData };
    if (!payload.password) delete payload.password; // Don't submit if empty

    try {
      const res = await updateProfile(payload);
      if (res.success) {
        showToast('Profile updated successfully', 'success');
      } else {
        showToast(res.message, 'error');
      }
    } catch (err) {
      showToast('Failed to save profile changes', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold text-slate-850 dark:text-slate-100">
          Account & Profile Settings
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Customise your profile details and theme preferences.
        </p>
      </div>

      {/* Main Settings Panel */}
      <div className="glass-card rounded-2xl p-6 space-y-6">
        {/* Avatar Upload */}
        <div className="flex flex-col items-center sm:flex-row gap-5 pb-6 border-b border-slate-100 dark:border-slate-850">
          <div className="relative group">
            {user?.profilePicture ? (
              <img
                src={user.profilePicture}
                alt={user.name}
                className="h-20 w-20 rounded-2xl object-cover ring-2 ring-slate-205 dark:ring-slate-800"
              />
            ) : (
              <div className="h-20 w-20 rounded-2xl bg-brand-500/10 text-brand-600 flex items-center justify-center font-bold text-3xl">
                {user?.name.charAt(0)}
              </div>
            )}
            <label className="absolute inset-0 bg-slate-950/40 rounded-2xl flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera className="text-white" size={18} />
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>
          <div>
            <h4 className="font-bold text-slate-800 dark:text-slate-200">
              Profile Photo
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
              Upload jpeg/png image, maximum 2MB size. Click on the avatar box to choose a file.
            </p>
            {uploading && <span className="text-xs text-brand-500 font-semibold mt-1 block">Uploading file...</span>}
          </div>
        </div>

        {/* Theme Preferences */}
        <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-850">
          <div>
            <h4 className="font-bold text-slate-800 dark:text-slate-200">
              Interface Theme Mode
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Select your visual styling interface preference.
            </p>
          </div>
          <button
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-850 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-xl hover:bg-slate-200 transition-all"
          >
            {theme === 'dark' ? (
              <>
                <Sun size={14} />
                Light Mode
              </>
            ) : (
              <>
                <Moon size={14} />
                Dark Mode
              </>
            )}
          </button>
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleSubmit(handleProfileSubmit)} className="space-y-4">
          <h4 className="text-sm font-bold text-slate-850 dark:text-slate-100 flex items-center gap-2">
            <User size={16} className="text-brand-500" />
            General Information
          </h4>

          {/* Name & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                {...register('name')}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-200"
              />
              {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                {...register('email')}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-200"
              />
              {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>}
            </div>
          </div>

          {/* Parents Details (visible only to Student role) */}
          {user?.role === 'Student' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1.5">
                  Parent / Guardian Name
                </label>
                <input
                  type="text"
                  {...register('parentName')}
                  className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-850 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-200"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-655 dark:text-slate-400 mb-1.5">
                  Parent Contact Number
                </label>
                <input
                  type="text"
                  {...register('parentContact')}
                  className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-855 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-200"
                />
              </div>
            </div>
          )}

          {/* Password update section */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-850 space-y-4">
            <h4 className="text-sm font-bold text-slate-850 dark:text-slate-100 flex items-center gap-2">
              <Key size={16} className="text-brand-500" />
              Security Settings
            </h4>
            <div className="max-w-sm">
              <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1.5">
                New Password (leave blank to keep current)
              </label>
              <input
                type="password"
                {...register('password')}
                placeholder="Minimum 6 characters"
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 dark:text-slate-200"
              />
              {errors.password && <p className="text-xs text-rose-500 mt-1">{errors.password.message}</p>}
            </div>
          </div>

          {/* Submit */}
          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-105 dark:border-slate-850">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs shadow-md shadow-brand-500/10 disabled:opacity-50 transition-all"
            >
              {savingProfile ? (
                'Saving...'
              ) : (
                <>
                  <Check size={14} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Role details box */}
      <div className="p-4 rounded-xl border border-slate-200/50 bg-slate-50 dark:bg-slate-900/30 dark:border-slate-850 flex gap-3 text-xs text-slate-500 dark:text-slate-400">
        <ShieldAlert className="text-brand-500 shrink-0" size={16} />
        <div>
          <span className="font-semibold text-slate-700 dark:text-slate-305">Account Metadata Info</span>
          <p className="mt-0.5">
            You are logged in with the <span className="font-bold text-brand-600 dark:text-brand-400">{user?.role}</span> account. 
            Certain parameters (such as roll numbers, subjects list, class divisions) are locked administratively.
          </p>
        </div>
      </div>
    </div>
  );
};
export default ProfileSettings;
