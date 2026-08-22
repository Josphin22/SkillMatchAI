import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useTheme } from './hooks/useTheme';
import { useAuthStore } from './store/authStore';
import { authService } from './services/authService';

import ErrorBoundary from './components/ErrorBoundary';
import { ProtectedRoute } from './components/ProtectedRoute';
import { DashboardLayout } from './layouts/DashboardLayout';
import { AuthLayout } from './layouts/AuthLayout';

import { Landing } from './pages/Landing/Landing';
import { VerifyCertificate } from './pages/Landing/VerifyCertificate';
import { Login } from './pages/Auth/Login';
import { Signup } from './pages/Auth/Signup';
import { VerifyOTP } from './pages/Auth/VerifyOTP';
import { Button } from './components/ui/Button';
import { notify } from './utils/notifications';

// New Landing Pages
import HowItWorks from "./pages/Landing/HowItWorks";
import About from "./pages/Landing/About";
import Pricing from "./pages/Landing/Pricing";
import Contact from "./pages/Landing/Contact";

// Candidate Pages
import { CandidateDashboard } from './pages/Candidate/Dashboard';
import { CandidateJobs } from './pages/Candidate/CandidateJobs';
import { ApplicationsPage } from './pages/Candidate/Applications';
import { Certificates } from './pages/Candidate/Certificates';
import { SkillGapAnalysis } from './pages/Candidate/SkillGapAnalysis';
import { CareerRecommendations } from './pages/Candidate/CareerRecommendations';
import { ApplyCompanies } from './pages/Candidate/ApplyCompanies';
import { ResumeUpload } from './pages/Candidate/ResumeUpload';

// Recruiter Pages
import { RecruiterDashboard } from './pages/Recruiter/Dashboard';
import { PostJob } from './pages/Recruiter/PostJob';
import { Candidates } from './pages/Recruiter/Candidates';
import { ShortlistedCandidates } from './pages/Recruiter/Shortlisted';
import { InterviewPanel } from './pages/Recruiter/InterviewPanel';
import { Analytics } from './pages/Recruiter/Analytics';

// Shared Pages
import { Settings } from './pages/Shared/Settings';

// Admin Pages
import { AdminDashboard } from './pages/Admin/Dashboard';

// Layout Components
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import Watermark from "./components/ui/Watermark";

// Layout for Landing Pages
const LandingLayout = ({ children }) => {
    return (
        <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-grow">
                {children}
            </main>
            <Footer />
        </div>
    );
};

const App = () => {
    // Initialize theme on app load
    useTheme();

    const { login } = useAuthStore();

    useEffect(() => {
        authService.initAuthListener();
    }, []);

    useEffect(() => {
        const handleMagicLink = async () => {
            try {
                const result = await authService.completeMagicLinkSignIn();
                if (result?.success) {
                    notify.success("Email verified successfully! Welcome.");
                    const role = result.user?.role || 'CANDIDATE';
                    const dashboardPath = role === 'RECRUITER' ? '/recruiter/dashboard' : '/candidate/dashboard';
                    window.location.href = dashboardPath;
                }
            } catch (error) {
                console.error("Magic link verification failed", error);
            }
        };

        handleMagicLink();
    }, []);

    useEffect(() => {
        // Handle Google Login Simulation Callback
        const pendingLogin = localStorage.getItem('pending_google_login');
        if (pendingLogin) {
            try {
                const { userData, role } = JSON.parse(pendingLogin);
                login(userData, role);
                localStorage.removeItem('pending_google_login');

                // Navigate to dashboard based on role
                const dashboardPath = role === 'RECRUITER' ? '/recruiter/dashboard' : '/candidate/dashboard';
                window.location.href = dashboardPath;
            } catch (e) {
                console.error("Failed to parse pending login", e);
            }
        }
    }, [login]);

    return (
        <ErrorBoundary>
            <BrowserRouter>
                <Toaster position="top-right" />
                <Watermark />

                <Routes>
                    {/* Landing Pages with Navbar */}
                    <Route path="/" element={
                        <LandingLayout>
                            <Landing />
                        </LandingLayout>
                    } />

                    <Route path="/how-it-works" element={
                        <LandingLayout>
                            <HowItWorks />
                        </LandingLayout>
                    } />

                    <Route path="/about" element={
                        <LandingLayout>
                            <About />
                        </LandingLayout>
                    } />

                    <Route path="/pricing" element={
                        <LandingLayout>
                            <Pricing />
                        </LandingLayout>
                    } />

                    <Route path="/contact" element={
                        <LandingLayout>
                            <Contact />
                        </LandingLayout>
                    } />

                    <Route path="/verify/:id" element={
                        <LandingLayout>
                            <VerifyCertificate />
                        </LandingLayout>
                    } />

                    {/* Auth Routes */}
                    <Route element={<AuthLayout />}>
                        <Route path="/login" element={<Login />} />
                        <Route path="/signup" element={<Signup />} />
                        <Route path="/verify-otp" element={<VerifyOTP />} />
                    </Route>

                    {/* Candidate Protected Routes */}
                    <Route path="/candidate" element={
                        <ProtectedRoute allowedRoles={['CANDIDATE']}>
                            <DashboardLayout />
                        </ProtectedRoute>
                    }>
                        <Route index element={<Navigate to="/candidate/dashboard" replace />} />
                        <Route path="dashboard" element={<CandidateDashboard />} />
                        <Route path="resume-analyzer" element={<ResumeUpload />} />
                        <Route path="resume-upload" element={<ResumeUpload />} />
                        <Route path="job-matches" element={<CandidateJobs />} />
                        <Route path="applications" element={<ApplicationsPage />} />
                        <Route path="certificates" element={<Certificates />} />
                        <Route path="skill-gap" element={<SkillGapAnalysis />} />
                        <Route path="recommendations" element={<CareerRecommendations />} />
                        <Route path="settings" element={<Settings />} />

                        <Route path="apply-companies" element={<ApplyCompanies />} />
                    </Route>

                    {/* Recruiter Protected Routes */}
                    <Route path="/recruiter" element={
                        <ProtectedRoute allowedRoles={['RECRUITER', 'ADMIN']}>
                            <DashboardLayout />
                        </ProtectedRoute>
                    }>
                        <Route index element={<Navigate to="/recruiter/dashboard" replace />} />
                        <Route path="dashboard" element={<RecruiterDashboard />} />
                        <Route path="post-job" element={<PostJob />} />
                        <Route path="candidates" element={<Candidates />} />
                        <Route path="shortlisted" element={<ShortlistedCandidates />} />
                        <Route path="interview-panel" element={<InterviewPanel />} />
                        <Route path="analytics" element={<Analytics />} />
                        <Route path="settings" element={<Settings />} />
                    </Route>

                    {/* Admin Protected Routes */}
                    <Route path="/admin" element={
                        <ProtectedRoute allowedRoles={['ADMIN']}>
                            <DashboardLayout />
                        </ProtectedRoute>
                    }>
                        <Route index element={<Navigate to="/admin/dashboard" replace />} />
                        <Route path="dashboard" element={<AdminDashboard />} />
                    </Route>

                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </ErrorBoundary>
    );
};

export default App;
