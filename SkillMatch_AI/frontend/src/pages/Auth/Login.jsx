import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { notify } from '../../utils/notifications';
import { Loader2, Mail, Lock, Eye, EyeOff, ShieldCheck, Github, Chrome } from 'lucide-react';
import { authService } from '../../services/authService';
import { motion, AnimatePresence } from 'framer-motion';

const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
    role: z.string().min(1, 'Please select a role')
});

export const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const initialRole = searchParams.get('role') === 'RECRUITER' ? 'RECRUITER' : 'CANDIDATE';

    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [loginMode, setLoginMode] = useState('password');

    const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm({
        resolver: zodResolver(loginSchema),
        defaultValues: { role: initialRole }
    });

    const selectedRole = watch('role');

    const onSubmit = async (data) => {
        setIsLoading(true);
        try {
            if (loginMode === 'magic') {
                await authService.sendMagicLink(data.email);
                notify.success("Magic link sent! Check your inbox.");
            } else {
                const res = await login(data.email, data.password, data.role);
                if (res.success) {
                    const actualRole = (res.user?.role || data.role).toUpperCase();
                    notify.success(`Welcome back! Session verified.`);

                    if (actualRole === 'CANDIDATE') navigate('/candidate/dashboard');
                    else if (actualRole === 'RECRUITER') navigate('/recruiter/dashboard');
                    else navigate('/admin/dashboard');
                } else {
                    notify.error(res.error || "Authentication failed");
                }
            }
        } catch (error) {
            notify.error(error.message || "An unexpected error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    const handleForgotPassword = async () => {
        const email = watch('email');
        if (!email) {
            notify.error("Enter your email address first.");
            return;
        }
        setIsLoading(true);
        try {
            await authService.resetPassword(email);
            notify.success("Password reset link sent!");
        } catch (error) {
            notify.error(error.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleSignIn = async () => {
        setIsLoading(true);
        try {
            const res = await authService.signInWithGoogle(selectedRole);
            if (res.success) {
                notify.success(`Logged in with Google`);
                if (res.user.role === 'CANDIDATE') navigate('/candidate/dashboard');
                else navigate('/recruiter/dashboard');
            }
        } catch (error) {
            notify.error(error.message || "Google login failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-sm mx-auto"
        >
            <div className="text-left mb-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 text-primary text-[10px] font-bold uppercase tracking-widest mb-4">
                    <ShieldCheck size={12} /> Secure Access
                </div>
                <h2 className="text-4xl font-black tracking-tighter text-gray-900 dark:text-white leading-none">
                    Welcome <span className="text-primary italic">Back.</span>
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-3 font-medium">
                    Access your SkillMatch AI dashboard.
                </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Modern Role Switcher */}
                <div className="p-1 gap-1 flex bg-gray-100 dark:bg-cardDark rounded-2xl border border-gray-200/50 dark:border-gray-800">
                    <button
                        type="button"
                        onClick={() => setValue('role', 'CANDIDATE')}
                        className={`flex-1 py-2.5 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${selectedRole === 'CANDIDATE' ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        Candidate
                    </button>
                    <button
                        type="button"
                        onClick={() => setValue('role', 'RECRUITER')}
                        className={`flex-1 py-2.5 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${selectedRole === 'RECRUITER' ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        Recruiter
                    </button>
                    <input type="hidden" {...register('role')} />
                </div>

                <div className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Work Email</label>
                        <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
                            <Input
                                type="email"
                                placeholder="name@company.com"
                                {...register('email')}
                                className="pl-12 h-14 bg-gray-50 dark:bg-cardDark border-transparent focus:bg-white dark:focus:bg-gray-900 focus:ring-2 focus:ring-primary/20 rounded-2xl text-sm font-bold transition-all"
                            />
                        </div>
                        {errors.email && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.email.message}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <div className="flex justify-between items-center ml-1">
                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Password</label>
                            <button
                                type="button"
                                onClick={handleForgotPassword}
                                className="text-[10px] font-black uppercase text-primary hover:text-primaryDark transition-colors"
                            >
                                Forgot?
                            </button>
                        </div>
                        <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
                            <Input
                                type={showPassword ? "text" : "password"}
                                placeholder="••••••••"
                                {...register('password')}
                                className="pl-12 pr-12 h-14 bg-gray-50 dark:bg-cardDark border-transparent focus:bg-white dark:focus:bg-gray-900 focus:ring-2 focus:ring-primary/20 rounded-2xl text-sm font-bold transition-all"
                            />
                            <button
                                type="button"
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                        {errors.password && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.password.message}</p>}
                    </div>
                </div>

                <div className="space-y-4 pt-2">
                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full h-14 bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-primary dark:hover:bg-primary hover:text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl hover:shadow-primary/30 transition-all flex items-center justify-center gap-2"
                    >
                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign In to Portal"}
                    </Button>

                    <div className="relative py-4">
                        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100 dark:border-gray-800" /></div>
                        <div className="relative flex justify-center text-[10px]"><span className="px-4 bg-white dark:bg-bgDark text-gray-400 font-black uppercase tracking-widest">Social Gateway</span></div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={handleGoogleSignIn}
                            className="flex items-center justify-center gap-2 h-12 rounded-2xl border border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all text-gray-600 dark:text-gray-300 font-bold text-xs"
                        >
                            <Chrome size={16} className="text-red-500" /> Google
                        </button>
                        <button
                            type="button"
                            className="flex items-center justify-center gap-2 h-12 rounded-2xl border border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all text-gray-600 dark:text-gray-300 font-bold text-xs"
                        >
                            <Github size={16} /> GitHub
                        </button>
                    </div>
                </div>

                <p className="text-center text-xs text-gray-500 dark:text-gray-400 pt-6 font-medium">
                    New to the platform?{' '}
                    <Link to="/signup" className="text-primary font-black uppercase tracking-tighter hover:underline underline-offset-4">
                        Create Account
                    </Link>
                </p>
            </form>
        </motion.div>
    );
};
