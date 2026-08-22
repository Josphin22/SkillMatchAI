import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useThemeStore } from '../../store/themeStore';
import { Button } from '../../components/ui/Button';
import {
    User, Mail, Shield, Moon, Sun, Bell, Lock,
    LogOut, Trash2, Edit2, Briefcase, Users, FileText, CheckCircle
} from 'lucide-react';

// Custom Toggle Switch Component
const Toggle = ({ enabled, onChange }) => (
    <button
        type="button"
        className={`${enabled ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'
            } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none`}
        role="switch"
        aria-checked={enabled}
        onClick={onChange}
    >
        <span
            aria-hidden="true"
            className={`${enabled ? 'translate-x-5' : 'translate-x-0'
                } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
        />
    </button>
);

export const Settings = () => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useThemeStore();
    const isDark = theme === 'dark';

    // Mock state for notification preferences
    const [notifications, setNotifications] = useState({
        newApplications: true,
        interviewAlerts: true,
        shortlistUpdates: false,
    });

    const handleToggleNotification = (key) => {
        setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
    };

    return (
        <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 tracking-tight">Account Settings</h1>
                <p className="text-gray-500 dark:text-gray-400">Manage your profile, preferences, and account security.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column - Main Settings */}
                <div className="lg:col-span-2 space-y-6">

                    {/* Profile Information Card */}
                    <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden hover:shadow-md transition-shadow">
                        <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50/50 dark:bg-[#0f172a]/50">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                <div className="p-2 bg-blue-100 dark:bg-blue-500/10 rounded-lg text-blue-600 dark:text-blue-400">
                                    <User className="w-5 h-5" />
                                </div>
                                Profile Information
                            </h2>
                            <Button variant="outline" size="sm" className="gap-2 h-9 text-sm font-medium">
                                <Edit2 className="w-4 h-4" /> Edit Profile
                            </Button>
                        </div>
                        <div className="p-6 space-y-6">
                            <div className="flex items-center gap-6 pb-6 border-b border-gray-100 dark:border-gray-800/50">
                                <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-primary to-blue-500 flex items-center justify-center text-white text-2xl font-bold uppercase shadow-inner">
                                    {user?.name?.charAt(0) || 'R'}
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{user?.name || 'Recruiter Name'}</h3>
                                    <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                                        <Briefcase className="w-4 h-4" />
                                        Senior Talent Acquisition
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Email Address</label>
                                    <div className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-gray-100 flex items-center gap-3">
                                        <Mail className="w-4 h-4 text-gray-400" />
                                        {user?.email || 'recruiter@company.com'}
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Role Access</label>
                                    <div className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-gray-100 capitalize flex items-center gap-3">
                                        <Shield className="w-4 h-4 text-primary" />
                                        <span className="font-medium">{user?.role?.toLowerCase() || 'Recruiter'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Notifications Card */}
                    <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden hover:shadow-md transition-shadow">
                        <div className="p-6 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-[#0f172a]/50">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                <div className="p-2 bg-purple-100 dark:bg-purple-500/10 rounded-lg text-purple-600 dark:text-purple-400">
                                    <Bell className="w-5 h-5" />
                                </div>
                                Notification Preferences
                            </h2>
                        </div>
                        <div className="p-0 divide-y divide-gray-100 dark:divide-gray-800/50">
                            <div className="p-6 flex items-center justify-between hover:bg-gray-50/50 dark:hover:bg-[#0f172a]/30 transition-colors">
                                <div className="flex gap-4">
                                    <div className="mt-1"><Users className="w-5 h-5 text-gray-400" /></div>
                                    <div>
                                        <h3 className="font-medium text-gray-900 dark:text-white">New Candidate Applications</h3>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Get notified when a candidate applies to your job postings.</p>
                                    </div>
                                </div>
                                <Toggle enabled={notifications.newApplications} onChange={() => handleToggleNotification('newApplications')} />
                            </div>

                            <div className="p-6 flex items-center justify-between hover:bg-gray-50/50 dark:hover:bg-[#0f172a]/30 transition-colors">
                                <div className="flex gap-4">
                                    <div className="mt-1"><FileText className="w-5 h-5 text-gray-400" /></div>
                                    <div>
                                        <h3 className="font-medium text-gray-900 dark:text-white">Interview Notifications</h3>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Alerts for upcoming interviews and AI evaluation results.</p>
                                    </div>
                                </div>
                                <Toggle enabled={notifications.interviewAlerts} onChange={() => handleToggleNotification('interviewAlerts')} />
                            </div>

                            <div className="p-6 flex items-center justify-between hover:bg-gray-50/50 dark:hover:bg-[#0f172a]/30 transition-colors">
                                <div className="flex gap-4">
                                    <div className="mt-1"><CheckCircle className="w-5 h-5 text-gray-400" /></div>
                                    <div>
                                        <h3 className="font-medium text-gray-900 dark:text-white">Shortlist Updates</h3>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Weekly digest of newly shortlisted high-match candidates.</p>
                                    </div>
                                </div>
                                <Toggle enabled={notifications.shortlistUpdates} onChange={() => handleToggleNotification('shortlistUpdates')} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Preferences, Security, Danger Zone */}
                <div className="space-y-6">

                    {/* Preferences Card */}
                    <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden hover:shadow-md transition-shadow">
                        <div className="p-6 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-[#0f172a]/50">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                <div className="p-2 bg-yellow-100 dark:bg-yellow-500/10 rounded-lg text-yellow-600 dark:text-yellow-400">
                                    <Sun className="w-5 h-5" />
                                </div>
                                Appearance
                            </h2>
                        </div>
                        <div className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-medium text-gray-900 dark:text-white">Interface Theme</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Currently in {isDark ? 'Dark' : 'Light'} mode</p>
                                </div>
                                <button
                                    onClick={toggleTheme}
                                    className="p-3 bg-gray-100 dark:bg-gray-800 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors shadow-sm"
                                    aria-label="Toggle Theme"
                                >
                                    {isDark ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-indigo-500" />}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Security Card */}
                    <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden hover:shadow-md transition-shadow">
                        <div className="p-6 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-[#0f172a]/50">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                <div className="p-2 bg-emerald-100 dark:bg-emerald-500/10 rounded-lg text-emerald-600 dark:text-emerald-400">
                                    <Lock className="w-5 h-5" />
                                </div>
                                Security
                            </h2>
                        </div>
                        <div className="p-6">
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Ensure your account is using a long, random password to stay secure.</p>
                            <Button variant="outline" className="w-full justify-center gap-2">
                                <Lock className="w-4 h-4" /> Change Password
                            </Button>
                        </div>
                    </div>

                    {/* Danger Zone */}
                    <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-sm border border-red-100 dark:border-red-900/30 overflow-hidden hover:shadow-md hover:border-red-200 dark:hover:border-red-900/50 transition-all">
                        <div className="p-6 border-b border-red-50 dark:border-red-900/20 bg-red-50/30 dark:bg-red-900/10">
                            <h2 className="text-lg font-semibold text-red-600 dark:text-red-500 flex items-center gap-2">
                                Account Actions
                            </h2>
                        </div>
                        <div className="p-6 space-y-4">
                            <Button
                                onClick={logout}
                                variant="outline"
                                className="w-full justify-center gap-2 font-medium text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                            >
                                <LogOut className="w-4 h-4" /> Sign Out
                            </Button>

                            <Button
                                variant="outline"
                                className="w-full justify-center gap-2 font-medium text-red-600 border-red-100 hover:bg-red-50 hover:text-red-700 hover:border-red-200 dark:text-red-500 dark:border-red-900/30 dark:hover:bg-red-950/30 dark:hover:border-red-900/50 transition-colors"
                            >
                                <Trash2 className="w-4 h-4" /> Delete Account
                            </Button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Settings;
