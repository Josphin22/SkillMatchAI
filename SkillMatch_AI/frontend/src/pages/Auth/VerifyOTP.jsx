import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import OtpInput from 'react-otp-input';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/ui/Button';
import { verifyOTP, clearOTP } from '../../utils/otpGenerator';
import { notify } from '../../utils/notifications';
import { Loader2, ShieldCheck } from 'lucide-react';
import { authService } from '../../services/authService';

export const VerifyOTP = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [otp, setOtp] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Retrieve pending user data passed from Signup page
    const pendingUser = location.state?.pendingUser;

    const handleVerify = async (e) => {
        e.preventDefault();

        if (otp.length !== 6) {
            notify.error("Please enter a valid 6-digit OTP.");
            return;
        }

        setIsLoading(true);

        try {
            // Simulate API verification delay
            await new Promise(resolve => setTimeout(resolve, 1000));

            if (verifyOTP(otp)) {
                clearOTP();

                // If we have pending registration data, let's complete the registration
                if (pendingUser) {
                    await authService.registerUser(pendingUser);
                    notify.success(`Account verified! Logged in as ${pendingUser.role}`);

                    if (pendingUser.role === 'CANDIDATE') navigate('/candidate/dashboard');
                    else navigate('/recruiter/dashboard');
                } else {
                    notify.success('Account verified successfully!');
                    navigate('/login');
                }
            } else {
                notify.error("Invalid or expired OTP. Try again.");
            }
        } catch (error) {
            notify.error("Verification failed.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md space-y-8 text-center"
        >
            <div className="flex justify-center mb-6">
                <div className="bg-primary/10 p-4 rounded-full">
                    <ShieldCheck className="w-12 h-12 text-primary" />
                </div>
            </div>

            <div>
                <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Check your email</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                    We've sent a 6-digit confirmation code to {pendingUser?.email || 'your email'}.
                </p>
                {/* Visual debug simulation for prototype */}
                <p className="text-xs text-accent mt-2">Prototype Hint: Check the console or use the previously generated OTP!</p>
            </div>

            <form onSubmit={handleVerify} className="space-y-8 mt-8 flex flex-col items-center">
                <OtpInput
                    value={otp}
                    onChange={setOtp}
                    numInputs={6}
                    renderSeparator={<span className="mx-2 text-gray-300 dark:text-gray-600">-</span>}
                    renderInput={(props) => <input {...props} />}
                    inputStyle={{
                        width: '3rem',
                        height: '3.5rem',
                        margin: '0',
                        fontSize: '1.5rem',
                        borderRadius: '0.5rem',
                        border: '1px solid #e2e8f0',
                        backgroundColor: 'transparent',
                        color: 'inherit',
                        textAlign: 'center'
                    }}
                    containerStyle="justify-center flex bg-transparent dark:[&_input]:border-gray-800"
                />

                <Button type="submit" className="w-full h-12 text-lg font-medium" disabled={isLoading || otp.length !== 6}>
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                    {isLoading ? "Verifying..." : "Verify Code"}
                </Button>

                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Didn't receive a code?{' '}
                    <button type="button" className="font-medium text-primary hover:text-primary/80 transition-colors">
                        Resend
                    </button>
                </p>
            </form>
        </motion.div>
    );
};
