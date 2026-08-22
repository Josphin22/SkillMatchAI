import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import { notify } from '../../utils/notifications';
import { Loader2, ShieldCheck, MailWarning } from 'lucide-react';
import { motion } from 'framer-motion';

export const VerifyEmail = () => {
    const navigate = useNavigate();
    const [status, setStatus] = useState('verifying'); // verifying | success | error

    useEffect(() => {
        const finalizeSignIn = async () => {
            try {
                const result = await authService.completeMagicLinkSignIn();
                if (result?.success) {
                    setStatus('success');
                    notify.success("Identity verified! Welcome to SkillMatch AI.");

                    // Redirect based on role
                    const role = result.user.role;
                    if (role === 'CANDIDATE') navigate('/candidate/dashboard');
                    else if (role === 'RECRUITER') navigate('/recruiter/dashboard');
                    else navigate('/dashboard');
                } else {
                    setStatus('error');
                    notify.error("This link is not valid or has already been used.");
                }
            } catch (err) {
                console.error(err);
                setStatus('error');
                notify.error(err.message || "Could not verify your email link.");
            }
        };

        finalizeSignIn();
    }, [navigate]);

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md p-8 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-2xl text-center"
            >
                {status === 'verifying' && (
                    <div className="space-y-6">
                        <div className="inline-flex items-center justify-center p-4 bg-primary/10 rounded-full text-primary">
                            <Loader2 className="animate-spin" size={48} />
                        </div>
                        <h2 className="text-2xl font-black text-gray-900 dark:text-white">Verifying Identity</h2>
                        <p className="text-gray-500 font-medium tracking-tight">
                            Hang tight! We're authenticating your secure magic link session via Firebase.
                        </p>
                    </div>
                )}

                {status === 'success' && (
                    <div className="space-y-6">
                        <div className="inline-flex items-center justify-center p-4 bg-green-100 dark:bg-green-900/30 rounded-full text-green-600">
                            <ShieldCheck size={48} />
                        </div>
                        <h2 className="text-2xl font-black text-gray-900 dark:text-white">Access Granted!</h2>
                        <p className="text-gray-500 font-medium tracking-tight">
                            Identity verified. Taking you to your dashboard in second...
                        </p>
                    </div>
                )}

                {status === 'error' && (
                    <div className="space-y-6">
                        <div className="inline-flex items-center justify-center p-4 bg-red-100 dark:bg-red-900/30 rounded-full text-red-600">
                            <MailWarning size={48} />
                        </div>
                        <h2 className="text-2xl font-black text-gray-900 dark:text-white">Link Verification Failed</h2>
                        <p className="text-gray-500 font-medium mb-4">
                            The link may have expired or was opened on an incompatible device.
                        </p>
                        <button
                            onClick={() => navigate('/login')}
                            className="w-full py-4 bg-primary text-white font-bold rounded-2xl shadow-xl shadow-primary/20 hover:scale-[1.02] transition-transform"
                        >
                            Return to Sign In
                        </button>
                    </div>
                )}
            </motion.div>
        </div>
    );
};
