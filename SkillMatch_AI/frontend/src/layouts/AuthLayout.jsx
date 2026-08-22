import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Network, Sparkles, Sun, Moon } from 'lucide-react';
import Logo from '../components/ui/Logo';
import { useThemeStore } from '../store/themeStore';

export const AuthLayout = () => {
    return (
        <div className="min-h-screen grid lg:grid-cols-2 bg-gray-50 dark:bg-bgDark transition-colors duration-300 font-sans">

            {/* Branding Panel (Hidden on Mobile) */}
            <div className="hidden lg:flex flex-col justify-between p-12 bg-primary dark:bg-sidebarDark border-r border-transparent dark:border-gray-800 text-white relative overflow-hidden">
                {/* Abstract Background Design */}
                <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3">
                    <div className="w-[500px] h-[500px] rounded-full bg-accent/20 blur-3xl opacity-50" />
                </div>
                <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/4">
                    <div className="w-[400px] h-[400px] rounded-full bg-green-500/20 blur-3xl opacity-40" />
                </div>

                <div className="relative z-10">
                    <div className="mb-12">
                        <Logo size={48} variant="white" />
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                    >
                        <h1 className="text-5xl font-bold leading-tight tracking-tight mb-6">
                            Next-gen hiring <br />
                            <span className="text-green-300">powered by AI.</span>
                        </h1>
                        <p className="text-xl text-green-50 max-w-md font-light">
                            Match elite talent with top-tier companies instantly. Bias-free, hyper-accurate, and incredibly fast.
                        </p>
                    </motion.div>
                </div>

                <div className="relative z-10 flex items-center gap-4 text-sm text-green-200/80 font-medium">
                    <Sparkles size={18} className="text-green-300" />
                    <span>Trusted by 500+ startups & enterprise companies</span>
                </div>
            </div>

            {/* Auth Form Panel */}
            <div className="flex flex-col justify-center items-center p-8 bg-white dark:bg-bgDark relative">
                <div className="absolute top-8 right-8">
                    <button
                        onClick={useThemeStore.getState().toggleTheme}
                        className="p-2 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-cardDark text-gray-500 dark:text-gray-400 hover:text-primary transition-colors"
                    >
                        {useThemeStore((state) => state.theme) === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                    </button>
                </div>
                {/* Mobile Header (Only visible on small screens) */}
                <div className="absolute top-8 left-8 lg:hidden flex items-center gap-2">
                    <Logo size={32} />
                </div>

                <div className="w-full max-w-md">
                    <Outlet />
                </div>
            </div>

        </div>
    );
};
