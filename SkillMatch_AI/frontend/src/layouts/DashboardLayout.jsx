import { useState, useEffect, useCallback } from 'react';
import { Outlet, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { notificationService } from '../services/notificationService';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { useUiStore } from '../store/uiStore';
import { useThemeStore } from '../store/themeStore';
import { ROUTES } from '../constants/routes';
import { ROLES } from '../constants/roles';
import {
    LayoutDashboard, FileText, Briefcase, FileBadge2,
    BarChart3, User, LogOut, Menu, Sun, Moon,
    Settings, Video, Users, CheckCircle, LineChart, Target,
    BarChart, ShieldAlert, Building2, TrendingUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Logo from '../components/ui/Logo';
import { useInterviewEligibility } from '../hooks/useInterviewEligibility';
import { Lock } from 'lucide-react';

export const DashboardLayout = () => {
    const { isAuthenticated, role, user, logout } = useAuth();
    const { sidebarCollapsed, toggleSidebar } = useUiStore();
    const { theme, toggleTheme } = useThemeStore();
    const { eligible } = useInterviewEligibility();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [notifOpen, setNotifOpen] = useState(false);

    const fetchNotifications = useCallback(async () => {
        if (!user) return;
        try {
            const data = await notificationService.getNotifications();
            setNotifications(data || []);
            setUnreadCount((data || []).filter(n => !n.is_read).length);
        } catch (error) {
            console.error("Failed to fetch notifications:", error);
        }
    }, [user]);

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 15000);
        return () => clearInterval(interval);
    }, [fetchNotifications]);

    const handleMarkAllRead = async () => {
        try {
            await notificationService.markAllAsRead();
            fetchNotifications();
            toast.success("All notifications marked as read");
        } catch (error) {
            console.error(error);
        }
    };

    const handleNotifClick = async (notif) => {
        try {
            if (!notif.is_read) {
                await notificationService.markAsRead(notif.notification_id);
                fetchNotifications();
            }
            setNotifOpen(false);
            
            const msg = notif.message.toLowerCase();
            if (msg.includes('interview')) {
                navigate('/candidate/dashboard');
            } else if (msg.includes('shortlisted') || msg.includes('applied') || msg.includes('review') || msg.includes('status')) {
                if (role === 'RECRUITER') {
                    navigate('/recruiter/candidates');
                } else {
                    navigate('/candidate/applications');
                }
            } else if (msg.includes('certificate')) {
                navigate('/candidate/certificates');
            }
        } catch (error) {
            console.error(error);
        }
    };
    const location = useLocation();
    const navigate = useNavigate();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    // Define navigation links based on user role
    const getNavLinks = () => {
        switch (role) {
            case 'CANDIDATE':
                return [
                    { name: 'Dashboard', path: '/candidate/dashboard', icon: <LayoutDashboard size={20} /> },
                    { name: 'ATS Resume Analyzer', path: '/candidate/resume-analyzer', icon: <FileText size={20} /> },
                    { name: 'Applications', path: '/candidate/applications', icon: <Briefcase size={20} /> },
                    { name: 'Apply for Companies', path: '/candidate/apply-companies', icon: <Building2 size={20} /> },
                    { name: 'Skill Gap Analysis', path: '/candidate/skill-gap', icon: <BarChart3 size={20} /> },
                    { name: 'Certificates', path: '/candidate/certificates', icon: <FileBadge2 size={20} /> },
                    { name: 'Career Path', path: '/candidate/recommendations', icon: <TrendingUp size={20} /> },
                    { name: 'Settings', path: '/candidate/settings', icon: <Settings size={20} /> },
                ];
            case 'RECRUITER':
                return [
                    { name: 'Dashboard', path: '/recruiter/dashboard', icon: <LayoutDashboard size={20} /> },
                    { name: 'Post Job', path: '/recruiter/post-job', icon: <Briefcase size={20} /> },
                    { name: 'Candidates', path: '/recruiter/candidates', icon: <Users size={20} /> },
                    { name: 'Shortlisted', path: '/recruiter/shortlisted', icon: <CheckCircle size={20} /> },
                    { name: 'Interview Panel', path: '/recruiter/interview-panel', icon: <Video size={20} /> },
                    { name: 'Analytics', path: '/recruiter/analytics', icon: <LineChart size={20} /> },
                    { name: 'Settings', path: '/recruiter/settings', icon: <Settings size={20} /> },
                ];
            case 'ADMIN':
                return [
                    { name: 'Analytics', path: '/admin/dashboard', icon: <BarChart size={20} /> },
                    { name: 'Fraud Detection', path: '/admin/dashboard', icon: <ShieldAlert size={20} /> },
                ];
            default:
                return [];
        }
    };

    const navLinks = getNavLinks().map(link => ({
        ...link,
        isLocked: role === 'CANDIDATE' && link.name === 'AI Interview' && !eligible
    }));

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-bgDark font-sans transition-colors duration-300">
            {/* Sidebar */}
            <motion.aside
                initial={false}
                animate={{ width: sidebarCollapsed ? 80 : 260 }}
                className="z-20 hidden md:flex flex-col bg-white dark:bg-sidebarDark border-r border-gray-100 dark:border-gray-800 transition-all duration-300 relative"
            >
                {/* Logo Area */}
                <div className="h-16 flex items-center justify-center border-b border-gray-100 dark:border-gray-800">
                    <Logo size={sidebarCollapsed ? 32 : 32} showText={!sidebarCollapsed} />
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto overflow-x-hidden">
                    {navLinks.map((link) => {
                        const isActive = location.pathname.startsWith(link.path);
                        const isLocked = link.isLocked;

                        return (
                            <Link
                                key={link.name}
                                to={isLocked ? '#' : link.path}
                                onClick={(e) => {
                                    if (isLocked) {
                                        e.preventDefault();
                                        // Optional: notify why it's locked
                                    }
                                }}
                                className={`flex items-center px-3 py-3 rounded-xl mb-1 transition-all group relative overflow-hidden ${isActive
                                    ? 'bg-primary/20 text-primary font-bold'
                                    : isLocked
                                        ? 'opacity-40 cursor-not-allowed grayscale'
                                        : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-gray-100'
                                    }`}
                                title={sidebarCollapsed ? (isLocked ? `${link.name} (Locked)` : link.name) : ""}
                            >
                                <div className={`${isActive ? 'text-primary dark:text-accent' : 'text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300'}`}>
                                    {isLocked ? <Lock size={20} /> : link.icon}
                                </div>

                                <AnimatePresence mode="wait">
                                    {!sidebarCollapsed && (
                                        <motion.span
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -10 }}
                                            transition={{ duration: 0.2 }}
                                            className="ml-3 whitespace-nowrap text-sm flex items-center justify-between w-full"
                                        >
                                            {link.name}
                                            {isLocked && <Lock size={12} className="ml-2 text-gray-400" />}
                                        </motion.span>
                                    )}
                                </AnimatePresence>

                                {/* Active Indicator Bar */}
                                {isActive && !isLocked && (
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-primary dark:bg-accent rounded-r-full" />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* User Area Footer */}
                <div className="p-4 border-t border-gray-100 dark:border-gray-800">
                    <button
                        onClick={handleLogout}
                        className={`w-full flex items-center px-3 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors ${sidebarCollapsed ? 'justify-center' : ''}`}
                        title={sidebarCollapsed ? "Logout" : ""}
                    >
                        <LogOut size={20} />
                        {!sidebarCollapsed && <span className="ml-3 font-medium">Logout</span>}
                    </button>
                </div>
            </motion.aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden relative">

                {/* Topbar */}
                <header className="h-16 bg-white/80 dark:bg-sidebarDark/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 flex items-center justify-between px-4 sm:px-6 z-10">

                    <div className="flex items-center">
                        <button
                            onClick={toggleSidebar}
                            className="p-2 mr-4 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-500 hover:text-primary transition-colors focus:outline-none hidden md:block"
                        >
                            <Menu size={20} />
                        </button>

                        <div className="hidden sm:flex flex-col">
                            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200 capitalize">
                                {location.pathname.split('/').pop().replace('-', ' ')}
                            </h2>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{role} PORTAL</p>
                        </div>
                    </div>

                    <div className="flex items-center space-x-3 sm:space-x-4">
                        {/* Notifications Bell Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => setNotifOpen(!notifOpen)}
                                className="p-2 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-cardDark text-gray-500 dark:text-gray-400 hover:text-primary transition-colors relative"
                            >
                                <Bell size={18} />
                                {unreadCount > 0 && (
                                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-[9px] font-bold leading-none text-white transform translate-x-1/3 -translate-y-1/3 bg-red-500 rounded-full">
                                        {unreadCount}
                                    </span>
                                )}
                            </button>

                            {notifOpen && (
                                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-xl overflow-hidden z-50">
                                    <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                                        <h3 className="font-bold text-sm text-gray-900 dark:text-white uppercase tracking-tight">Notifications</h3>
                                        {unreadCount > 0 && (
                                            <button
                                                onClick={handleMarkAllRead}
                                                className="text-xs text-primary font-bold hover:underline"
                                            >
                                                Mark all read
                                            </button>
                                        )}
                                    </div>
                                    <div className="max-h-60 overflow-y-auto divide-y divide-gray-50 dark:divide-gray-800">
                                        {notifications.length > 0 ? (
                                            notifications.map((notif) => (
                                                <div
                                                    key={notif.notification_id}
                                                    onClick={() => handleNotifClick(notif)}
                                                    className={`p-4 text-left cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/40 ${!notif.is_read ? 'bg-primary/[0.02] dark:bg-primary/5 font-semibold' : ''}`}
                                                >
                                                    <p className="text-xs text-gray-800 dark:text-gray-200">{notif.message}</p>
                                                    <p className="text-[9px] text-gray-400 mt-1">
                                                        {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="p-6 text-center text-xs text-gray-400">
                                                No new notifications
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Theme Toggle */}
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-cardDark text-gray-500 dark:text-gray-400 hover:text-primary transition-colors"
                        >
                            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                        </button>

                        {/* User Profile Badge */}
                        <div className="flex items-center gap-3 pl-4 border-l border-gray-200 dark:border-gray-700">
                            <div className="hidden sm:block text-right">
                                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{user?.name || 'User'}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{user?.email || 'user@example.com'}</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold shadow-sm">
                                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};
