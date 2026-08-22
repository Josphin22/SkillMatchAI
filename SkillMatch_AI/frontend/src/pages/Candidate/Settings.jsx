import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { notify } from '../../utils/notifications';
import {
    User, Mail, Phone, Lock, Bell,
    Shield, Palette, Save, Loader2,
    Eye, EyeOff, Globe, Smartphone, Info
} from 'lucide-react';
import { motion } from 'framer-motion';

export const Settings = () => {
    const { user, login } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Form states
    const [profileData, setProfileData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '9876543210',
        bio: 'Passionate about building efficient and scalable software solutions.'
    });

    const [securityData, setSecurityData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            // Simulate API update
            await new Promise(resolve => setTimeout(resolve, 1000));
            // Update local state via auth hook/store
            login(profileData, 'CANDIDATE');
            notify.success("Profile updated successfully!");
        } catch (error) {
            notify.error("Failed to update profile");
        } finally {
            setIsLoading(false);
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (securityData.newPassword !== securityData.confirmPassword) {
            notify.error("Passwords do not match");
            return;
        }
        setIsLoading(true);
        try {
            await new Promise(resolve => setTimeout(resolve, 1200));
            notify.success("Password changed successfully!");
            setSecurityData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error) {
            notify.error("Failed to change password");
        } finally {
            setIsLoading(false);
        }
    };

    const [notificationSettings, setNotificationSettings] = useState({
        'Job Matches': true,
        'Application Updates': true,
        'AI Interview Results': true,
        'Platform News': false
    });

    const handleToggle = (title) => {
        setNotificationSettings(prev => ({
            ...prev,
            [title]: !prev[title]
        }));
    };

    const handleSavePreferences = async () => {
        setIsLoading(true);
        try {
            await new Promise(resolve => setTimeout(resolve, 800));
            notify.success("Preferences saved!");
        } catch (error) {
            notify.error("Failed to save preferences");
        } finally {
            setIsLoading(false);
        }
    };

    const tabs = [
        { id: 'profile', label: 'Profile', icon: <User size={18} /> },
        { id: 'security', label: 'Security', icon: <Shield size={18} /> },
        { id: 'notifications', label: 'Notifications', icon: <Bell size={18} /> },
        { id: 'appearance', label: 'Appearance', icon: <Palette size={18} /> }
    ];

    return (
        <div className="max-w-4xl mx-auto space-y-6 pb-20 px-4">
            <div>
                <h1 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white">Settings</h1>
                <p className="text-gray-500 dark:text-gray-400">Manage your account settings and preferences.</p>
            </div>

            <div className="flex flex-col md:flex-row gap-8">
                {/* Sidebar Tabs */}
                <div className="md:w-64 space-y-1">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === tab.id
                                ? 'bg-primary/20 text-primary shadow-sm border border-primary/10'
                                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
                                }`}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="flex-1">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        {activeTab === 'profile' && (
                            <Card className="border-none shadow-xl bg-white dark:bg-cardDark backdrop-blur-xl">
                                <CardHeader>
                                    <CardTitle>Public Profile</CardTitle>
                                    <CardDescription>How others see you on the platform.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <form onSubmit={handleProfileUpdate} className="space-y-6">
                                        <div className="flex items-center gap-6 pb-6 border-b border-gray-100 dark:border-gray-800">
                                            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-2xl border-4 border-white dark:border-gray-800 shadow-lg">
                                                {profileData.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <Button type="button" variant="outline" size="sm">Change Avatar</Button>
                                                <p className="text-xs text-gray-500 mt-2">JPG, GIF or PNG. Max size 800K</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                                            <div className="space-y-2">
                                                <label className="text-sm font-semibold">Full Name</label>
                                                <div className="relative">
                                                    <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                                    <Input
                                                        className="pl-10"
                                                        value={profileData.name}
                                                        onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-semibold">Email Address</label>
                                                <div className="relative">
                                                    <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                                    <Input
                                                        className="pl-10"
                                                        value={profileData.email}
                                                        disabled
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-semibold">Phone Number</label>
                                                <div className="relative">
                                                    <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                                    <Input
                                                        className="pl-10"
                                                        value={profileData.phone}
                                                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold">Professional Bio</label>
                                            <textarea
                                                className="w-full min-h-[100px] rounded-xl border border-gray-200 dark:border-gray-800 bg-transparent p-4 text-sm focus:ring-2 focus:ring-primary/50 outline-none"
                                                value={profileData.bio}
                                                onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                                            />
                                        </div>

                                        <div className="pt-4 flex justify-end">
                                            <Button type="submit" disabled={isLoading} className="gap-2">
                                                {isLoading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                                                Save Changes
                                            </Button>
                                        </div>
                                    </form>
                                </CardContent>
                            </Card>
                        )}

                        {activeTab === 'security' && (
                            <Card className="border-none shadow-xl bg-white dark:bg-cardDark backdrop-blur-xl">
                                <CardHeader>
                                    <CardTitle>Security Settings</CardTitle>
                                    <CardDescription>Update your password and secure your account.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <form onSubmit={handlePasswordChange} className="space-y-6">
                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <label className="text-sm font-semibold">Current Password</label>
                                                <div className="relative">
                                                    <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                                    <Input
                                                        type={showPassword ? "text" : "password"}
                                                        className="pl-10 pr-10"
                                                        placeholder="••••••••"
                                                        value={securityData.currentPassword}
                                                        onChange={(e) => setSecurityData({ ...securityData, currentPassword: e.target.value })}
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowPassword(!showPassword)}
                                                        className="absolute right-3 top-3 text-gray-400 hover:text-primary transition-colors"
                                                    >
                                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <label className="text-sm font-semibold">New Password</label>
                                                    <Input
                                                        type="password"
                                                        placeholder="••••••••"
                                                        value={securityData.newPassword}
                                                        onChange={(e) => setSecurityData({ ...securityData, newPassword: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-sm font-semibold">Confirm Password</label>
                                                    <Input
                                                        type="password"
                                                        placeholder="••••••••"
                                                        value={securityData.confirmPassword}
                                                        onChange={(e) => setSecurityData({ ...securityData, confirmPassword: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="p-4 bg-primary/5 rounded-xl border border-primary/10 space-y-2">
                                            <h4 className="text-sm font-bold text-primary flex items-center gap-2">
                                                <Shield size={16} /> Password Requirements
                                            </h4>
                                            <ul className="text-xs text-primary/70 list-disc ml-5 space-y-1">
                                                <li>Minimum 8 characters long</li>
                                                <li>At least one specialized character</li>
                                                <li>At least one number</li>
                                            </ul>
                                        </div>

                                        <div className="pt-4 flex justify-end">
                                            <Button type="submit" disabled={isLoading} className="gap-2">
                                                {isLoading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                                                Update Password
                                            </Button>
                                        </div>
                                    </form>
                                </CardContent>
                            </Card>
                        )}

                        {activeTab === 'notifications' && (
                            <Card className="border-none shadow-xl bg-white dark:bg-cardDark backdrop-blur-xl">
                                <CardHeader>
                                    <CardTitle>Email Notifications</CardTitle>
                                    <CardDescription>Opt-in or out of specific communication.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="space-y-4">
                                        {[
                                            { title: 'Job Matches', desc: 'New jobs that match your skills' },
                                            { title: 'Application Updates', desc: 'Status changes on your applications' },
                                            { title: 'AI Interview Results', desc: 'When your interview evaluation is ready' },
                                            { title: 'Platform News', desc: 'Major updates and feature announcements' }
                                        ].map((item, i) => {
                                            const isEnabled = notificationSettings[item.title];
                                            return (
                                                <div
                                                    key={i}
                                                    className="flex items-center justify-between p-4 bg-gray-50/50 dark:bg-gray-800/50 rounded-2xl hover:bg-gray-100/50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer group"
                                                    onClick={() => handleToggle(item.title)}
                                                >
                                                    <div>
                                                        <p className="text-sm font-bold group-hover:text-primary transition-colors">{item.title}</p>
                                                        <p className="text-xs text-gray-500">{item.desc}</p>
                                                    </div>
                                                    <div className={`w-12 h-6 rounded-full relative transition-all duration-300 border ${isEnabled ? 'bg-primary border-primary' : 'bg-gray-200 dark:bg-gray-700 border-gray-300 dark:border-gray-600'
                                                        }`}>
                                                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-300 ${isEnabled ? 'right-1' : 'left-1'
                                                            }`} />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div className="pt-4 flex justify-end">
                                        <Button
                                            onClick={handleSavePreferences}
                                            disabled={isLoading}
                                            className="gap-2"
                                        >
                                            {isLoading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                                            Save Preferences
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {activeTab === 'appearance' && (
                            <Card className="border-none shadow-xl bg-white dark:bg-cardDark backdrop-blur-xl">
                                <CardHeader>
                                    <CardTitle>Theme Customization</CardTitle>
                                    <CardDescription>Personalize your dashboard experience.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="p-4 bg-white dark:bg-gray-800 border-2 border-primary rounded-2xl flex flex-col items-center gap-4 cursor-pointer">
                                            <div className="w-full h-24 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-100 dark:border-gray-800 relative overflow-hidden">
                                                <div className="absolute left-2 top-2 w-8 h-2 bg-primary rounded-full" />
                                                <div className="absolute left-2 top-6 w-12 h-1 bg-gray-200 dark:bg-gray-700 rounded-full" />
                                                <div className="absolute right-2 bottom-2 w-6 h-6 bg-gray-100 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700" />
                                            </div>
                                            <p className="text-sm font-bold">Standard Theme</p>
                                            <Badge variant="primary" className="text-[10px]">Active</Badge>
                                        </div>

                                        <div className="p-4 bg-gray-50 dark:bg-gray-900 border-2 border-transparent hover:border-gray-200 dark:hover:border-gray-800 rounded-2xl flex flex-col items-center gap-4 cursor-pointer opacity-60">
                                            <div className="w-full h-24 bg-white dark:bg-black rounded-lg border border-gray-100 dark:border-gray-900 relative p-4 space-y-2 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
                                                <div className="w-full h-2 bg-gray-100 rounded-full animate-pulse" />
                                                <div className="w-2/3 h-2 bg-gray-100 rounded-full animate-pulse" />
                                            </div>
                                            <p className="text-sm font-bold">High Contrast</p>
                                            <Badge variant="outline" className="text-[10px]">Coming Soon</Badge>
                                        </div>
                                    </div>

                                    <div className="p-6 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-2xl border border-indigo-500/20 text-center">
                                        <h4 className="font-bold text-indigo-600 dark:text-indigo-400">Experimental: Ambient Lighting</h4>
                                        <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">Dynamic glowing effects based on your dashboard metrics. May impact performance.</p>
                                        <Button size="sm" variant="outline" className="mt-4 border-indigo-500/30 text-indigo-600 hover:bg-indigo-500/10">Try Beta</Button>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </motion.div>
                </div>
            </div>
        </div>
    );
};
