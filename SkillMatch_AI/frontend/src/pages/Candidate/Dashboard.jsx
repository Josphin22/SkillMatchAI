import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useResumeStore } from '../../store/resumeStore';
import { resumeService } from '../../services/resumeService';
import { candidateService } from '../../services/candidateService';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Progress } from '../../components/ui/Progress';
import {
    TrendingUp, Briefcase, Clock, CheckCircle2,
    XCircle, AlertCircle, Upload, ChevronRight,
    Sparkles, Zap, Smartphone, Globe, ShieldCheck,
    Search, Download, Trash2, PieChart, FileText, Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export const CandidateDashboard = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState(null);

    // Dashboard State
    const [stats, setStats] = useState({
        total_applications: 0,
        shortlisted: 0,
        pending: 0,
        rejected: 0
    });
    const [recentApps, setRecentApps] = useState([]);
    const [resumeAnalysis, setResumeAnalysis] = useState(null);
    const [animatedScore, setAnimatedScore] = useState(0);

    const [profileScores, setProfileScores] = useState({
        resume_score: 0,
        interview_score: 0,
        overall_score: 0
    });

    const candidateId = user?.uid || user?.id;

    // 1. Fetch Application Summary
    const fetchStats = async () => {
        if (!candidateId) return;
        try {
            const data = await candidateService.getStats(candidateId);
            setStats({
                total_applications: data.total_applications || 0,
                shortlisted: data.shortlisted || 0,
                pending: data.pending || 0,
                rejected: data.rejected || 0
            });
        } catch (err) {
            console.error("Stats fetch failed", err);
            setError("Failed to sync application statistics.");
        }
    };

    // 2. Fetch Profile Scores from Python Backend
    const fetchProfileScores = async () => {
        if (!candidateId) return;
        try {
            const data = await candidateService.getProfileScores(candidateId);
            setProfileScores(data);
            setAnimatedScore(data.resume_score || 0);
        } catch (err) {
            console.error("Profile scores fetch failed", err);
        }
    };

    // 3. Fetch Candidate Report and Real Applications
    const fetchRecentData = async () => {
        if (!candidateId) return;
        try {
            const [apps, report] = await Promise.all([
                candidateService.getApplications(candidateId),
                candidateService.getReport(candidateId).catch(() => null)
            ]);
            
            if (apps && Array.isArray(apps)) {
                setRecentApps(apps.slice(0, 5));
            }

            if (report) {
                setResumeAnalysis({
                    score: report.resume_score || 0,
                    matched_skills: report.skills || [],
                    missing_skills: report.skill_gaps || [],
                    suggestions: report.improvements || []
                });
            }
        } catch (err) {
            console.error("Recent data fetch failed", err);
        }
    };

    useEffect(() => {
        const initDashboard = async () => {
            if (!candidateId) return;
            setLoading(true);
            await Promise.all([fetchStats(), fetchRecentData(), fetchProfileScores()]);
            setLoading(false);
        };
        initDashboard();
    }, [candidateId]);

    // 4. Handle Resume Upload (Real Flask Backend Integration)
    const handleResumeUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file || !candidateId) return;

        setUploading(true);
        const toastId = toast.loading("Uploading and analyzing resume via Flask AI engine...");

        try {
            const data = await resumeService.uploadResume(file, candidateId);

            const analysisResult = {
                score: data.resume_score || 0,
                matched_skills: data.skills || [],
                missing_skills: data.missing_skills || [],
                suggestions: data.improvements || []
            };

            setResumeAnalysis(analysisResult);
            setAnimatedScore(data.resume_score || 0);
            setProfileScores(prev => ({
                ...prev,
                resume_score: data.resume_score || 0
            }));

            toast.success("Resume analyzed successfully by AI engine!", { id: toastId });
            // Refresh stats and report
            await Promise.all([fetchStats(), fetchRecentData(), fetchProfileScores()]);
        } catch (err) {
            toast.error(err.message || "Failed to process resume.", { id: toastId });
        } finally {
            setUploading(false);
        }
    };

    if (loading) {
        return (
            <div className="h-[70vh] flex flex-col items-center justify-center space-y-4">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                <p className="font-bold text-gray-500 animate-pulse uppercase tracking-widest text-xs">Synchronizing with Backend...</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-10">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black tracking-tight text-gray-900 dark:text-white leading-tight">
                        Candidate <span className="text-primary italic">Dashboard</span>
                    </h1>
                    <p className="text-gray-500 mt-2">
                        Welcome back, {user?.name}. You have <strong>{stats.shortlisted}</strong> active shortlists today.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Badge className="bg-emerald-500/10 text-emerald-500 border-none px-4 py-2 rounded-xl font-black">
                        LIVE MATCHING ACTIVE
                    </Badge>
                </div>
            </div>

            {/* Application Statistics Section */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Total Applications', count: stats.total_applications, icon: <Briefcase />, color: 'primary' },
                    { label: 'Shortlisted', count: stats.shortlisted, icon: <CheckCircle2 />, color: 'emerald-500' },
                    { label: 'Pending', count: stats.pending, icon: <Clock />, color: 'amber-500' },
                    { label: 'Rejected', count: stats.rejected, icon: <XCircle />, color: 'rose-500' },
                ].map((stat, idx) => (
                    <Card key={idx} className="border-none shadow-sm hover:shadow-md transition-shadow dark:bg-[#111827]">
                        <CardContent className="p-6 flex items-center justify-between">
                            <div className="space-y-1">
                                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{stat.label}</p>
                                <p className={`text-4xl font-black text-${stat.color}`}>{stat.count}</p>
                            </div>
                            <div className={`p-4 bg-${stat.color}/10 text-${stat.color} rounded-2xl`}>
                                {stat.icon}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Status Summary Message */}
            <Card className="border-l-4 border-l-primary bg-primary/5 border-none shadow-none rounded-2xl">
                <CardContent className="p-5 flex items-start gap-4">
                    <Zap className="text-primary mt-1 shrink-0" size={20} />
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 leading-relaxed italic">
                        "You have applied to {stats.total_applications} jobs. {stats.shortlisted} applications are shortlisted, {stats.pending} are under review, and {stats.rejected} were rejected. Improve your resume score to increase your chances by adding missing skills like {resumeAnalysis?.missing_skills?.[0] || 'Cloud Architecture'}."
                    </p>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left: Resume Analysis & Upload */}
                <div className="space-y-8 lg:col-span-1">
                    <Card className="border-none shadow-lg dark:bg-[#111827] overflow-hidden rounded-[2rem]">
                        <CardHeader className="pb-2">
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="text-primary" size={18} /> Resume Accuracy
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 space-y-8 flex flex-col items-center text-center">
                            {/* Circular Score Indicator */}
                            <div className="relative w-40 h-40">
                                <svg className="w-full h-full transform -rotate-90">
                                    <circle
                                        cx="80" cy="80" r="70"
                                        stroke="currentColor"
                                        strokeWidth="12"
                                        fill="transparent"
                                        className="text-gray-100 dark:text-gray-800"
                                    />
                                    <motion.circle
                                        cx="80" cy="80" r="70"
                                        stroke="currentColor"
                                        strokeWidth="12"
                                        fill="transparent"
                                        strokeDasharray={440}
                                        initial={{ strokeDashoffset: 440 }}
                                        animate={{ strokeDashoffset: 440 - (440 * (profileScores.resume_score || animatedScore || 0)) / 100 }}
                                        transition={{ duration: 1.5, ease: "easeOut" }}
                                        className="text-primary shadow-lg shadow-primary/20"
                                    />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-4xl font-black text-gray-900 dark:text-white">
                                        {profileScores.resume_score || animatedScore}%
                                    </span>
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Resume<br />Score</span>
                                </div>
                            </div>

                            {/* Additional Profile Scores */}
                            <div className="grid grid-cols-2 gap-4 w-full">
                                <div className="p-4 bg-accent/5 rounded-2xl border border-accent/10">
                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Interview</p>
                                    <p className="text-lg font-black text-accent">{profileScores.interview_score}%</p>
                                </div>
                                <div className="p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Overall</p>
                                    <p className="text-lg font-black text-emerald-500">{profileScores.overall_score}%</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h3 className="text-lg font-bold">Improve your Score</h3>
                                <p className="text-xs text-gray-500">Upload a fresh resume to get an updated AI analysis.</p>
                            </div>

                            {/* Drag & Drop Upload */}
                            <div className="w-full">
                                <input
                                    type="file"
                                    id="resume-dash-upload"
                                    className="hidden"
                                    onChange={handleResumeUpload}
                                    accept=".pdf,.docx"
                                    disabled={uploading}
                                />
                                <label
                                    htmlFor="resume-dash-upload"
                                    className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-3xl cursor-pointer transition-all ${uploading ? 'bg-gray-50 border-gray-200 pointer-events-none' : 'hover:bg-primary/5 border-primary/20 hover:border-primary/40'}`}
                                >
                                    {uploading ? (
                                        <div className="flex flex-col items-center animate-pulse">
                                            <Sparkles className="text-primary mb-2 animate-bounce" size={24} />
                                            <span className="text-xs font-bold text-primary">AI ANALYZING...</span>
                                        </div>
                                    ) : (
                                        <>
                                            <Upload className="text-gray-400 mb-2" size={24} />
                                            <span className="text-xs font-black text-gray-600 dark:text-gray-400 uppercase tracking-widest">Upload Resume</span>
                                            <span className="text-[10px] text-gray-400 mt-1">PDF or DOCX only</span>
                                        </>
                                    )}
                                </label>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Skill Gap Suggestions */}
                    <Card className="border-none shadow-lg dark:bg-[#111827] rounded-[2rem]">
                        <CardHeader>
                            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                                <Zap className="text-amber-500" size={16} /> Skill Growth Roadmap
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 pt-0 space-y-6">
                            {resumeAnalysis ? (
                                <>
                                    <div className="space-y-3">
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Add missing skills:</p>
                                        <div className="flex flex-wrap gap-2">
                                            {resumeAnalysis.missing_skills.map(skill => (
                                                <Badge key={skill} variant="outline" className="border-primary/30 text-primary font-bold">{skill}</Badge>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        {resumeAnalysis.suggestions.map((sug, i) => (
                                            <div key={i} className="flex gap-3 text-xs text-gray-600 dark:text-gray-400">
                                                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                                                <p>{sug}</p>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <div className="text-center py-6 text-gray-400 text-sm italic">
                                    Upload your resume to see skill recommendations.
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Right: Recent Applications Table */}
                <div className="lg:col-span-2 space-y-8">
                    <Card className="border-none shadow-lg dark:bg-[#111827] rounded-[2rem] overflow-hidden">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle className="text-xl">Recent Applications</CardTitle>
                                <CardDescription>Track your progress across companies</CardDescription>
                            </div>
                            <Button variant="ghost" className="text-xs font-black uppercase tracking-widest text-primary">View All</Button>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-gray-50 dark:bg-gray-800/50">
                                            <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Company</th>
                                            <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Role</th>
                                            <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Match Score</th>
                                            <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Date</th>
                                            <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                        {recentApps.map((app, idx) => (
                                            <tr key={idx} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/20 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center font-bold text-gray-500 text-xs">
                                                            {app.company.charAt(0)}
                                                        </div>
                                                        <span className="font-bold text-gray-900 dark:text-white uppercase text-xs tracking-tighter">{app.company}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">{app.role}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex-1 w-20 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                                                            <div
                                                                className={`h-full rounded-full ${app.match_score >= 80 ? 'bg-primary' : app.match_score >= 60 ? 'bg-amber-500' : 'bg-rose-500'}`}
                                                                style={{ width: `${app.match_score}%` }}
                                                            />
                                                        </div>
                                                        <span className="text-xs font-black">{app.match_score}%</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-xs font-medium text-gray-500">
                                                    {app.date}
                                                </td>
                                                <td className="px-6 py-4 text-right pr-10">
                                                    <Badge
                                                        className={`border-none px-3 py-1 font-black text-[9px] uppercase tracking-widest rounded-lg ${app.status === 'Shortlisted' ? 'bg-emerald-500/10 text-emerald-600' :
                                                            app.status === 'Pending' ? 'bg-amber-500/10 text-amber-600' :
                                                                'bg-rose-500/10 text-rose-600'
                                                            }`}
                                                    >
                                                        {app.status}
                                                    </Badge>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Quick Access Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card className="border-none bg-gradient-to-br from-[#0f172a] to-[#1e293b] text-white p-6 rounded-[2rem] relative overflow-hidden group">
                            <div className="relative z-10 space-y-4">
                                <PieChart className="text-primary mb-2" size={32} />
                                <h3 className="text-xl font-black italic">Skill Gap Analysis</h3>
                                <p className="text-sm text-gray-400">Deep dive into your technical stack and see how you rank against peers.</p>
                                <Link to="/candidate/skill-gap">
                                    <Button className="bg-white text-slate-900 hover:bg-primary hover:text-white rounded-xl uppercase font-black text-xs tracking-widest px-6 h-12">Analyze Now</Button>
                                </Link>
                            </div>
                            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Zap size={120} />
                            </div>
                        </Card>

                        <Card className="border-none bg-primary p-6 rounded-[2rem] text-white relative overflow-hidden group">
                            <div className="relative z-10 space-y-4">
                                <ShieldCheck className="text-white mb-2" size={32} />
                                <h3 className="text-xl font-black italic">Certification Store</h3>
                                <p className="text-primary-foreground/80 text-sm">Validating your skills with ISO-standard AI certifications.</p>
                                <Link to="/candidate/certificates">
                                    <Button className="bg-slate-900 text-white hover:bg-slate-800 rounded-xl uppercase font-black text-xs tracking-widest px-6 h-12">View Store</Button>
                                </Link>
                            </div>
                            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Award size={120} />
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};
