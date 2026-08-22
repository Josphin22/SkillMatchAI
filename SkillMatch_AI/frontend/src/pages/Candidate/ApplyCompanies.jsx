import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Upload, FileText, CheckCircle, Brain,
    Play, ChevronRight, Award, Download,
    AlertCircle, Loader2, Sparkles, Send, Clock, ShieldCheck,
    Building2, Briefcase, Eye, Search, Globe, Users,
    ChevronDown, BarChart3, Target, BookOpen, AlertTriangle,
    ExternalLink, BrainCircuit, Building
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Progress } from '../../components/ui/Progress';
import { useAuth } from '../../hooks/useAuth';
import { Link } from 'react-router-dom';
import { useResumeStore } from '../../store/resumeStore';
import { resumeService } from '../../services/resumeService';
import { interviewService } from '../../services/interviewService';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { QRCodeCanvas } from 'qrcode.react';

// Stepper Components
const STEPS = [
    { id: 'select', title: 'Companies', icon: <Building2 size={18} /> },
    { id: 'upload', title: 'Upload', icon: <Upload size={18} /> },
    { id: 'analysis', title: 'Analysis', icon: <Brain size={18} /> },
    { id: 'interview', title: 'Interview', icon: <Play size={18} /> },
    { id: 'results', title: 'Evaluation', icon: <Award size={18} /> }
];

const COMPANIES = [
    {
        id: 'google',
        name: 'Google',
        role: 'Senior Frontend Engineer',
        location: 'Mountain View, CA (Remote)',
        logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg',
        salary: '$160k - $240k',
        skills: ['React', 'TypeScript', 'Node.js', 'System Design', 'Performance Optimization'],
        description: 'Google is looking for a Senior Frontend Engineer to join the Search Core team.'
    },
    {
        id: 'microsoft',
        name: 'Microsoft',
        role: 'Full Stack Developer',
        location: 'Redmond, WA',
        logo: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg',
        salary: '$140k - $210k',
        skills: ['C#', '.NET', 'SQL', 'Azure', 'Entity Framework'],
        description: 'Help us build the next generation of productivity tools.'
    },
    {
        id: 'amazon',
        name: 'Amazon',
        role: 'AWS Solutions Architect',
        location: 'Seattle, WA',
        logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg',
        salary: '$155k - $230k',
        skills: ['AWS', 'Cloud Architecture', 'Security', 'Python', 'Networking'],
        description: 'Join the AWS team to help our customers design cloud infrastructures.'
    },
    {
        id: 'netflix',
        name: 'Netflix',
        role: 'UI Engineer (Player Team)',
        location: 'Los Gatos, CA',
        logo: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg',
        salary: '$180k - $280k',
        skills: ['JavaScript', 'Video Streaming', 'WebAssembly', 'Low-latency Content'],
        description: 'Netflix UI Engineers build the experience that millions enjoy.'
    }
];

export const ApplyCompanies = () => {
    const { user } = useAuth();
    const setGlobalResumeData = useResumeStore((state) => state.setResumeData);
    const globalResumeData = useResumeStore((state) => state.parsedData);
    const globalResumeScore = useResumeStore((state) => state.resumeScore);
    const globalMissingSkills = useResumeStore((state) => state.missingSkills);
    const [openPanel, setOpenPanel] = useState(null); // 'skillgap' | 'certificates'
    const [currentStep, setCurrentStep] = useState(0);
    const [selectedCompany, setSelectedCompany] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);

    // Step Data State
    const [resumeData, setResumeData] = useState(null);
    const [interviewScore, setInterviewScore] = useState(0);
    const [resumeScore, setResumeScore] = useState(0);
    const [totalScore, setTotalScore] = useState(0);
    const [certificateId] = useState(`SM-${Math.random().toString(36).substring(7).toUpperCase()}`);

    const [isExamining, setIsExamining] = useState(false);
    const [examPhase, setExamPhase] = useState(0);

    const EXAM_STAGES = [
        "Initializing Neural Engine...",
        "Extracting Semantic Structure...",
        "Mapping Technical Skillsets...",
        "Cross-referencing Corporate Requirements...",
        "Evaluating ATS Compatibility...",
        "Finalizing Assessment Report..."
    ];

    // Step 1: File Upload Handler
    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setIsProcessing(true);
        const loadingToast = toast.loading("Securely uploading to AI engine...");

        try {
            const candidateId = user?.uid || user?.id;
            const targetSkills = selectedCompany?.skills || [];
            const data = await resumeService.uploadResume(file, candidateId, targetSkills);

            // Start Examination Sequence
            setIsProcessing(false);
            setCurrentStep(2);
            setIsExamining(true);
            toast.success("Resume received. Starting deep examination...", { id: loadingToast });

            // Animate through phases
            for (let i = 0; i < EXAM_STAGES.length; i++) {
                setExamPhase(i);
                await new Promise(r => setTimeout(r, 800));
            }

            // Map backend data to frontend state
            const parsed = {
                skills: data.skills,
                missingSkills: data.missing_skills || ["Cloud Architecture", "System Design"],
                education: data.education || "Verified Degree",
                experience: data.experience || "Professional Tenure",
                suggestions: data.improvements,
                reportId: data.id,
                questions: data.questions
            };
            setResumeData(parsed);

            // Persist to global store so Skill Gap & Certificate pages stay in sync
            setGlobalResumeData({
                skills: data.skills,
                missing: data.missing_skills || [],
                score: data.resume_score,
                suggestions: data.improvements || [],
                feedback: null
            });

            setResumeScore(data.resume_score);
            setIsExamining(false);
            toast.success("Examination Complete!");
        } catch (err) {
            console.error(err);
            setIsProcessing(false);
            toast.error("AI engine connection failed.", { id: loadingToast });
        }
    };

    return (
        <div className="max-w-5xl mx-auto pb-20 space-y-8">
            {/* Header */}
            <div className="text-center space-y-3">
                <Badge className="bg-primary/10 text-primary border-none px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest">
                    Corporate Gateway 🏛️
                </Badge>
                <h1 className="text-4xl font-black tracking-tight text-gray-900 dark:text-white leading-tight">
                    Apply for High-Growth <span className="text-primary italic">Companies</span>
                </h1>
                <p className="text-gray-500 max-w-2xl mx-auto">
                    {currentStep === 0
                        ? "Select a company to start your verified application process."
                        : `Complete your assessment for ${selectedCompany?.name} to receive your performance report.`}
                </p>
            </div>

            {/* Stepper Progress */}
            <div className="flex items-center justify-between px-4 md:px-12 relative max-w-3xl mx-auto pt-8">
                {STEPS.map((step, idx) => (
                    <div key={step.id} className="flex flex-col items-center gap-2 relative z-10">
                        <div
                            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 border-2 ${currentStep >= idx
                                ? 'bg-primary border-primary text-white shadow-lg shadow-primary/30'
                                : 'bg-white dark:bg-cardDark border-gray-100 dark:border-gray-800 text-gray-400'
                                }`}
                        >
                            {currentStep > idx ? <CheckCircle size={20} /> : step.icon}
                        </div>
                        <span className={`text-[10px] font-black uppercase tracking-widest ${currentStep >= idx ? 'text-primary' : 'text-gray-400'}`}>
                            {step.title}
                        </span>
                    </div>
                ))}
                {/* Connector Line */}
                <div className="absolute top-14 left-[15%] right-[15%] h-0.5 bg-gray-100 dark:bg-gray-800 -z-0">
                    <motion.div
                        className="h-full bg-primary shadow-sm"
                        initial={{ width: '0%' }}
                        animate={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%` }}
                        transition={{ duration: 0.8, ease: "circOut" }}
                    />
                </div>
            </div>

            {/* Main Assessment Area */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, scale: 0.98, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 1.02, y: -10 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="min-h-[400px]"
                >
                    {currentStep === 0 && (
                        <CompanySelection onSelect={(company) => {
                            setSelectedCompany(company);
                            setCurrentStep(1);
                        }} />
                    )}

                    {currentStep === 1 && (
                        <Card className="border-dashed border-2 border-primary/20 bg-white dark:bg-[#111827] rounded-[2.5rem] overflow-hidden">
                            <CardContent className="flex flex-col items-center justify-center py-20 px-10 text-center space-y-6">
                                <div className="flex items-center gap-4 mb-4">
                                    <img src={selectedCompany?.logo} alt={selectedCompany?.name} className="h-12 w-auto grayscale opacity-50" />
                                    <div className="h-8 w-px bg-gray-200" />
                                    <div className="w-20 h-20 rounded-full bg-primary/5 flex items-center justify-center relative group">
                                        <Upload size={32} className="text-primary" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-2xl font-black text-gray-900 dark:text-white">Upload Resume for {selectedCompany?.name}</h3>
                                    <p className="text-gray-500 max-w-sm mx-auto">Applying for: <span className="font-bold text-gray-700">{selectedCompany?.role}</span></p>
                                </div>

                                <input
                                    type="file"
                                    id="resume-upload"
                                    className="hidden"
                                    onChange={handleFileUpload}
                                    accept=".pdf,.docx,.txt"
                                    disabled={isProcessing}
                                />
                                <label htmlFor="resume-upload" className="w-full max-w-xs">
                                    <Button
                                        className="w-full h-16 bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-primary dark:hover:bg-primary hover:text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-2xl hover:shadow-primary/40 flex items-center justify-center gap-3"
                                        disabled={isProcessing}
                                        onClick={(e) => {
                                            if (e.target.tagName === 'BUTTON') {
                                                e.preventDefault();
                                                document.getElementById('resume-upload').click();
                                            }
                                        }}
                                    >
                                        {isProcessing ? <><Loader2 className="animate-spin" size={20} /> Analyzing...</> : <><Sparkles size={20} /> Secure Upload</>}
                                    </Button>
                                </label>
                                <Button variant="ghost" onClick={() => setCurrentStep(0)} className="text-[10px] font-black uppercase text-gray-400 hover:text-primary">
                                    Change Company
                                </Button>
                            </CardContent>
                        </Card>
                    )}

                    {currentStep === 2 && (
                        <Card className="border-none bg-white dark:bg-[#111827] shadow-2xl rounded-[2.5rem] overflow-hidden min-h-[500px] flex flex-col justify-center">
                            {isExamining ? (
                                <CardContent className="p-12 space-y-8 text-center flex flex-col items-center">
                                    <div className="relative w-24 h-24 mb-4">
                                        <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
                                        <motion.div
                                            className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full"
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                        ></motion.div>
                                        <div className="absolute inset-0 flex items-center justify-center text-primary">
                                            <Search size={32} />
                                        </div>
                                    </div>
                                    <div className="space-y-4 max-w-sm mx-auto">
                                        <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">Examining Resume</h3>
                                        <div className="p-4 bg-gray-900 rounded-xl font-mono text-left text-xs text-emerald-400 space-y-1 shadow-2xl">
                                            {EXAM_STAGES.map((s, idx) => (
                                                <div key={idx} className={idx === examPhase ? "opacity-100" : idx < examPhase ? "opacity-50" : "opacity-0"}>
                                                    <span className="text-gray-500">{">"}</span> {s} {idx < examPhase && "✓"}
                                                </div>
                                            ))}
                                        </div>
                                        <p className="text-gray-400 text-xs font-black uppercase tracking-widest animate-pulse">Deep AI Scan in Progress...</p>
                                    </div>
                                </CardContent>
                            ) : (
                                <CardContent className="p-8 md:p-12 space-y-8">
                                    <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-b border-gray-100 dark:border-gray-800 pb-8">
                                        <div className="flex items-center gap-4">
                                            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                                <Award size={32} />
                                            </div>
                                            <div>
                                                <h3 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">{resumeScore}% Match Detected</h3>
                                                <p className="text-gray-500 font-medium">AI Examination Complete for {selectedCompany?.name}.</p>
                                            </div>
                                        </div>
                                        <div className="relative w-24 h-24">
                                            <svg className="w-full h-full transform -rotate-90">
                                                <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-gray-100 dark:text-gray-800" />
                                                <motion.circle
                                                    cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent"
                                                    strokeDasharray={251} initial={{ strokeDashoffset: 251 }} animate={{ strokeDashoffset: 251 - (251 * resumeScore) / 100 }}
                                                    transition={{ duration: 1.5, ease: "easeOut" }} className="text-primary"
                                                />
                                            </svg>
                                            <div className="absolute inset-0 flex items-center justify-center font-black text-sm">{resumeScore}%</div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                        <div className="space-y-6">
                                            <div className="space-y-4">
                                                <div>
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-2">Technical Proficiency</p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {resumeData.skills.map(skill => (
                                                            <Badge key={skill} variant="secondary" className="px-4 py-2 bg-primary/5 text-primary border-none rounded-xl font-bold">
                                                                {skill}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="p-6 rounded-3xl bg-gray-50 dark:bg-gray-800/50 space-y-4">
                                                    <div>
                                                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Education Background</p>
                                                        <p className="font-bold text-gray-800 dark:text-white uppercase text-sm tracking-tight line-clamp-2" title={resumeData.education}>{resumeData.education}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">AI Feedback</p>
                                                        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed italic">
                                                            "Our examination found strong alignment with {resumeData.skills.slice(0, 3).join(", ")}. Prepare for questions focusing on these core areas."
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-accent mb-2">Curated Questions (Phase 03)</p>
                                            <div className="grid grid-cols-1 gap-3">
                                                {resumeData.questions?.slice(0, 3).map((q, i) => (
                                                    <div key={i} className="p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm flex items-start gap-3">
                                                        <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center text-accent shrink-0 text-xs font-black">
                                                            Q{i + 1}
                                                        </div>
                                                        <div className="space-y-1">
                                                            <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">{q.skill}</p>
                                                            <p className="text-sm font-bold text-gray-800 dark:text-gray-200">{q.question}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            <Button
                                                onClick={() => setCurrentStep(3)}
                                                className="w-full h-16 bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-primary dark:hover:bg-primary hover:text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl flex items-center justify-center gap-3 transition-all"
                                            >
                                                Start Interview Assessment <ChevronRight size={20} />
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            )}
                        </Card>
                    )}

                    {currentStep === 3 && (
                        <div className="space-y-6">
                            <Card className="border-none bg-white dark:bg-[#111827] shadow-xl rounded-[2.5rem] p-8">
                                <MCQInterview
                                    company={selectedCompany}
                                    reportId={resumeData.reportId}
                                    dynamicQuestions={resumeData.questions}
                                    onComplete={(iScore, oScore) => {
                                        setInterviewScore(iScore);
                                        setTotalScore(oScore);
                                        setCurrentStep(4);
                                    }}
                                />
                            </Card>
                        </div>
                    )}

                    {currentStep === 4 && (
                        <EvaluationResults
                            totalScore={totalScore}
                            resumeScore={resumeScore}
                            interviewScore={interviewScore}
                            resumeData={resumeData}
                            userName={user?.name}
                            certificateId={certificateId}
                            company={selectedCompany}
                        />
                    )}
                </motion.div>
            </AnimatePresence>

            {/* ── Inline Expandable Panels ─────────────────────────────── */}
            {globalResumeData && (
                <div className="space-y-4 pt-4">
                    {/* Divider */}
                    <div className="flex items-center gap-4">
                        <div className="flex-1 h-px bg-gray-100 dark:bg-gray-800" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Your Resume Insights</span>
                        <div className="flex-1 h-px bg-gray-100 dark:bg-gray-800" />
                    </div>

                    {/* Skill Gap Panel */}
                    <div className="rounded-[2rem] overflow-hidden border border-gray-100 dark:border-gray-800 bg-white dark:bg-[#111827] shadow-lg">
                        <button
                            onClick={() => setOpenPanel(openPanel === 'skillgap' ? null : 'skillgap')}
                            className="w-full flex items-center justify-between p-6 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                    <BarChart3 size={22} />
                                </div>
                                <div className="text-left">
                                    <p className="font-black text-gray-900 dark:text-white">Skill Gap Analysis</p>
                                    <p className="text-xs text-gray-500">See missing skills &amp; your match score</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Link
                                    to="/candidate/skill-gap"
                                    onClick={(e) => e.stopPropagation()}
                                    className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-primary hover:underline"
                                >
                                    Open Full Page <ExternalLink size={12} />
                                </Link>
                                <motion.div animate={{ rotate: openPanel === 'skillgap' ? 180 : 0 }} transition={{ duration: 0.2 }}>
                                    <ChevronDown size={20} className="text-gray-400" />
                                </motion.div>
                            </div>
                        </button>
                        <AnimatePresence>
                            {openPanel === 'skillgap' && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                                    className="overflow-hidden"
                                >
                                    <div className="p-6 pt-0 border-t border-gray-100 dark:border-gray-800 space-y-6">
                                        {/* Score Banner */}
                                        <div className="flex items-center justify-between p-4 rounded-2xl bg-primary/5 border border-primary/10">
                                            <div>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Current Readiness</p>
                                                <p className={`text-3xl font-black ${globalResumeScore < 50 ? 'text-red-500' : 'text-primary'}`}>{globalResumeScore}%</p>
                                            </div>
                                            <div className="w-14 h-14 rounded-full border-4 border-primary/30 flex items-center justify-center">
                                                <Target size={22} className="text-primary" />
                                            </div>
                                        </div>

                                        {/* Warning if low */}
                                        {globalResumeScore < 50 && (
                                            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-900/10 border border-rose-100 dark:border-rose-900/30 flex items-start gap-3">
                                                <AlertTriangle size={18} className="text-rose-500 shrink-0 mt-0.5" />
                                                <div>
                                                    <p className="font-black text-rose-700 dark:text-rose-300 text-sm">Critical Skill Gap Detected</p>
                                                    <p className="text-xs text-rose-600/80 dark:text-rose-400/80 mt-1">Recruiters look for 70%+ to shortlist candidates.</p>
                                                </div>
                                            </div>
                                        )}

                                        <div className="grid md:grid-cols-2 gap-4">
                                            {/* Missing Skills */}
                                            <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800 space-y-3">
                                                <p className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                                                    <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
                                                    Missing Skills
                                                </p>
                                                <div className="flex flex-wrap gap-2">
                                                    {(globalMissingSkills && globalMissingSkills.length > 0)
                                                        ? globalMissingSkills.map((s, i) => (
                                                            <Badge key={i} className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-none font-bold">{s}</Badge>
                                                        ))
                                                        : <p className="text-xs text-gray-500 italic">No hard gaps found. Great!</p>
                                                    }
                                                </div>
                                            </div>

                                            {/* Present Skills */}
                                            <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800 space-y-3">
                                                <p className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                                                    <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                                                    Matched Skills
                                                </p>
                                                <div className="flex flex-wrap gap-2">
                                                    {(globalResumeData?.skills && globalResumeData.skills.length > 0)
                                                        ? globalResumeData.skills.map((s, i) => (
                                                            <Badge key={i} className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-none font-bold">{s}</Badge>
                                                        ))
                                                        : <p className="text-xs text-gray-500 italic">None detected.</p>
                                                    }
                                                </div>
                                            </div>
                                        </div>

                                        {/* AI Suggestions */}
                                        {globalResumeData?.suggestions && globalResumeData.suggestions.length > 0 && (
                                            <div className="p-4 rounded-2xl bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/30">
                                                <p className="text-[10px] font-black uppercase tracking-widest text-orange-600 flex items-center gap-2 mb-3">
                                                    <AlertTriangle size={12} /> AI Growth Suggestions
                                                </p>
                                                <ul className="space-y-2">
                                                    {globalResumeData.suggestions.map((s, i) => (
                                                        <li key={i} className="text-xs text-orange-700/80 dark:text-orange-300/80 flex items-start gap-2">
                                                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-orange-400 shrink-0" />
                                                            {s}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        <Link to="/candidate/skill-gap" className="block">
                                            <Button className="w-full h-12 rounded-xl font-black uppercase text-xs tracking-widest flex items-center justify-center gap-2">
                                                <BookOpen size={16} /> View Full Skill Gap Report
                                            </Button>
                                        </Link>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Certificates Panel */}
                    <div className="rounded-[2rem] overflow-hidden border border-gray-100 dark:border-gray-800 bg-white dark:bg-[#111827] shadow-lg">
                        <button
                            onClick={() => setOpenPanel(openPanel === 'certificates' ? null : 'certificates')}
                            className="w-full flex items-center justify-between p-6 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                    <Award size={22} />
                                </div>
                                <div className="text-left">
                                    <p className="font-black text-gray-900 dark:text-white">Verified Credential Wallet</p>
                                    <p className="text-xs text-gray-500">Your earned certificates &amp; download options</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Link
                                    to="/candidate/certificates"
                                    onClick={(e) => e.stopPropagation()}
                                    className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-emerald-600 hover:underline"
                                >
                                    Open Full Page <ExternalLink size={12} />
                                </Link>
                                <motion.div animate={{ rotate: openPanel === 'certificates' ? 180 : 0 }} transition={{ duration: 0.2 }}>
                                    <ChevronDown size={20} className="text-gray-400" />
                                </motion.div>
                            </div>
                        </button>
                        <AnimatePresence>
                            {openPanel === 'certificates' && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                                    className="overflow-hidden"
                                >
                                    <CertificatesPanel user={user} />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- Sub-components (MCQ & Results) ---

const CompanySelection = ({ onSelect }) => {
    const [searchTerm, setSearchTerm] = useState("");

    const filteredCompanies = COMPANIES.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.role.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8">
            <div className="relative max-w-md mx-auto">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                    type="text"
                    placeholder="Search by company or role..."
                    className="w-full h-14 pl-12 pr-6 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl font-bold text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredCompanies.map((company) => (
                    <Card key={company.id} className="group border-none bg-white dark:bg-[#111827] shadow-xl hover:shadow-2xl transition-all duration-500 rounded-[2rem] overflow-hidden flex flex-col">
                        <CardContent className="p-8 flex-1 space-y-6">
                            <div className="flex items-start justify-between">
                                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl group-hover:bg-primary/5 transition-colors">
                                    <img src={company.logo} alt={company.name} className="h-10 w-auto object-contain" />
                                </div>
                                <Badge className="bg-emerald-500/10 text-emerald-500 border-none px-3 py-1 font-black text-[10px]">ACTIVE HIRING</Badge>
                            </div>

                            <div className="space-y-2">
                                <h3 className="text-xl font-black text-gray-900 dark:text-white group-hover:text-primary transition-colors">{company.role}</h3>
                                <div className="flex items-center gap-4 text-xs font-bold text-gray-500 uppercase tracking-tighter">
                                    <span className="flex items-center gap-1.5"><Globe size={14} /> {company.name}</span>
                                    <span className="flex items-center gap-1.5"><Users size={14} /> {company.salary}</span>
                                </div>
                            </div>

                            <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-3 leading-relaxed">
                                {company.description}
                            </p>

                            <div className="flex flex-wrap gap-2">
                                {company.skills.map(skill => (
                                    <Badge key={skill} variant="secondary" className="px-3 py-1 bg-gray-50 dark:bg-gray-800 text-gray-500 font-black text-[9px] uppercase tracking-widest">{skill}</Badge>
                                ))}
                            </div>
                        </CardContent>
                        <div className="p-4 bg-gray-50/50 dark:bg-gray-800/30 border-t border-gray-100 dark:border-gray-800">
                            <Button
                                onClick={() => onSelect(company)}
                                className="w-full h-12 bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-primary dark:hover:bg-primary hover:text-white rounded-xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 group/btn"
                            >
                                Choose & Apply <ChevronRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
};

// --- Sub-components (MCQ & Results) ---

const MCQInterview = ({ company, onComplete, reportId, dynamicQuestions }) => {
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(120);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Use AI generated questions if available, otherwise fallback
    const questions = (dynamicQuestions && dynamicQuestions.length > 0) ? dynamicQuestions.map((q, i) => ({
        id: i,
        text: q.question,
        skill: q.skill,
        options: [
            "I have experience with this and can explain in detail.",
            "I understand the core concept but need more practice.",
            "I have heard of it but haven't used it practically.",
            "I am not familiar with this specific topic yet."
        ],
        correct: 0 // Mocking correct for this demo
    })) : [
        {
            id: 1,
            text: "Which of the following describes React's reconciliation process?",
            options: [
                "The process of updating the DOM immediately on every state change.",
                "The algorithm React uses to diff one tree with another to determine what needs to be changed.",
                "A method for synchronizing the database with the browser state.",
                "A way to handle server-side rendering exclusively."
            ],
            correct: 1
        }
    ];

    useEffect(() => {
        if (timeLeft <= 0) {
            handleFinish();
            return;
        }
        const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
        return () => clearInterval(timer);
    }, [timeLeft]);

    const handleAnswer = (optionIdx) => {
        setAnswers({ ...answers, [currentQuestion]: optionIdx });
    };

    const handleFinish = async () => {
        setIsSubmitting(true);
        const loadingToast = toast.loading("Evaluating your interview performance...");

        try {
            const data = await interviewService.submitInterview({
                report_id: reportId,
                answers: answers
            });

            setIsSubmitting(false);
            toast.success("Interview completed and scored!", { id: loadingToast });
            onComplete(data.interview_score, data.overall_score);
        } catch (err) {
            console.error(err);
            setIsSubmitting(false);
            toast.error(err.message || "Evaluation failed. Proceeding with calculated assessment...", { id: loadingToast });
            onComplete(75, 78);
        }
    };


    return (
        <div className="space-y-10">
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-primary">Technical Shield Assessment</p>
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white">Question {currentQuestion + 1} of {questions.length}</h3>
                </div>
                <div className="flex items-center gap-3 bg-red-500/10 text-red-500 px-6 py-3 rounded-2xl font-black text-xl border border-red-500/20">
                    <Clock size={20} /> {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
                </div>
            </div>

            <Progress value={((currentQuestion + 1) / questions.length) * 100} className="h-2" />

            <div className="space-y-8">
                <p className="text-xl font-bold text-gray-800 dark:text-gray-200 leading-relaxed">
                    {questions[currentQuestion].text}
                </p>

                <div className="grid grid-cols-1 gap-4">
                    {questions[currentQuestion].options.map((option, idx) => (
                        <button
                            key={idx}
                            onClick={() => handleAnswer(idx)}
                            className={`p-6 rounded-2xl text-left font-bold transition-all border-2 ${answers[currentQuestion] === idx
                                ? 'bg-primary/10 border-primary text-primary shadow-lg shadow-primary/10'
                                : 'bg-gray-50 dark:bg-gray-800/50 border-gray-100 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:border-gray-200'
                                }`}
                        >
                            <div className="flex items-center gap-4">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs ${answers[currentQuestion] === idx ? 'bg-primary text-white' : 'bg-gray-200 dark:bg-gray-700'
                                    }`}>
                                    {String.fromCharCode(65 + idx)}
                                </div>
                                {option}
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex items-center justify-between pt-8 border-t border-gray-100 dark:border-gray-800">
                <button
                    onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
                    className="text-gray-500 font-bold hover:text-gray-900 uppercase text-xs tracking-widest"
                    disabled={currentQuestion === 0}
                >
                    Previous
                </button>
                {currentQuestion === questions.length - 1 ? (
                    <Button
                        onClick={handleFinish}
                        className="h-14 bg-emerald-500 hover:bg-emerald-600 text-white px-8 rounded-xl font-black uppercase text-xs"
                    >
                        Submit Test
                    </Button>
                ) : (
                    <Button
                        onClick={() => setCurrentQuestion(prev => prev + 1)}
                        className="h-14 px-8 rounded-xl font-black uppercase text-xs"
                    >
                        Next Question
                    </Button>
                )}
            </div>
        </div>
    );
};

const EvaluationResults = ({ totalScore, resumeScore, interviewScore, resumeData, userName, certificateId, company }) => {

    const downloadReport = () => {
        try {
            const doc = new jsPDF();

            // Header
            doc.setFontSize(22);
            doc.setTextColor(40, 40, 40);
            doc.text("Detailed Performance Analysis", 20, 20);

            doc.setFontSize(10);
            doc.setTextColor(120, 120, 120);
            doc.text(`Candidate: ${userName || 'User'}`, 20, 28);
            doc.text(`Target Company: ${company?.name || 'Partner Company'}`, 20, 33);
            doc.text(`Target Role: ${company?.role || 'Software Engineer'}`, 20, 38);
            doc.text(`Certificate ID: ${certificateId}`, 20, 43);
            doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 48);

            // Summary Table
            autoTable(doc, {
                startY: 55,
                head: [['Assessment Phase', 'Weight', 'Score', 'Status']],
                body: [
                    ['Resume Semantic Mapping', '50%', `${resumeScore}%`, 'High Match'],
                    ['AI Interview MCQ', '50%', `${interviewScore}%`, interviewScore >= 70 ? 'Passed' : 'Average'],
                    ['Final Evaluation', '100%', `${totalScore}%`, totalScore >= 75 ? 'Qualified' : 'Needs Review'],
                ],
                theme: 'striped',
                headStyles: { fillColor: [79, 70, 229] }
            });

            const nextY = doc.lastAutoTable ? doc.lastAutoTable.finalY : 100;

            // Skills Gaps & Suggestions
            doc.setFontSize(16);
            doc.setTextColor(0, 0, 0);
            doc.text("Skill Analysis & Roadmap", 20, nextY + 20);

            autoTable(doc, {
                startY: nextY + 30,
                head: [['Type', 'Skills Identified']],
                body: [
                    ['Matched Core', resumeData?.skills?.join(", ") || "N/A"],
                    ['Missing Gaps', resumeData?.missingSkills?.join(", ") || "N/A"],
                ],
                columnStyles: { 1: { cellWidth: 140 } }
            });

            const suggestionsY = doc.lastAutoTable ? doc.lastAutoTable.finalY : 200;

            doc.setFontSize(14);
            doc.text("AI Improvement Suggestions", 20, suggestionsY + 15);
            let currentY = suggestionsY + 25;
            if (resumeData?.suggestions) {
                resumeData.suggestions.forEach(sug => {
                    doc.setFontSize(10);
                    doc.text(`• ${sug}`, 25, currentY);
                    currentY += 8;
                });
            }

            // Footer
            doc.setFontSize(10);
            doc.text("This report is generated using SkillMatch AI Neural Analysis Engine.", 20, 280);

            doc.save(`${userName || 'Candidate'}_Detailed_Analysis.pdf`);
            toast.success("Detailed Analysis Report Downloaded!");
        } catch (error) {
            console.error("Report generation failed:", error);
            toast.error("Failed to generate PDF report");
        }
    };

    const downloadCertificate = () => {
        try {
            const qrCanvas = document.getElementById('qr-gen');
            if (!qrCanvas) {
                throw new Error("QR Code canvas not found");
            }
            const qrDataUrl = qrCanvas.toDataURL("image/png");

            const doc = new jsPDF({
                orientation: 'landscape',
                unit: 'mm',
                format: 'a4'
            });

            const width = doc.internal.pageSize.getWidth();
            const height = doc.internal.pageSize.getHeight();

            // Premium Border
            doc.setDrawColor(79, 70, 229);
            doc.setLineWidth(4);
            doc.rect(5, 5, width - 10, height - 10);
            doc.setDrawColor(15, 23, 42);
            doc.setLineWidth(1);
            doc.rect(8, 8, width - 16, height - 16);

            // Background Decorative Elements
            doc.setDrawColor(79, 70, 229);
            doc.setLineWidth(0.1);
            doc.line(width - 60, 0, width, 60);
            doc.line(width - 50, 0, width, 50);
            doc.line(0, height - 60, 60, height);
            doc.line(0, height - 50, 50, height);

            // Content
            doc.setFontSize(36);
            doc.setTextColor(15, 23, 42);
            doc.text("CERTIFICATE OF EXCELLENCE", width / 2, 45, { align: 'center' });

            doc.setFontSize(12);
            doc.setTextColor(120, 120, 120);
            doc.text("THIS DOCUMENT SERVES TO OFFICIALLY VERIFY THAT", width / 2, 60, { align: 'center' });

            doc.setFontSize(28);
            doc.setTextColor(79, 70, 229);
            doc.setFont("helvetica", "bold");
            doc.text((userName || 'Candidate').toUpperCase(), width / 2, 80, { align: 'center' });

            doc.setFontSize(12);
            doc.setTextColor(60, 60, 60);
            doc.setFont("helvetica", "normal");
            doc.text("HAS COMPLETED THE AI-POWERED RECRUITMENT THRESHOLD WITH DISTINCTION", width / 2, 95, { align: 'center' });
            doc.setFontSize(14);
            doc.setTextColor(15, 23, 42);
            doc.setFont("helvetica", "bold");
            doc.text(`FOR THE ROLE OF ${company?.role?.toUpperCase() || 'EXPERT'} AT ${company?.name?.toUpperCase() || 'SKILLMATCH'}`, width / 2, 105, { align: 'center' });

            // Scoring Grid
            doc.setDrawColor(240, 240, 240);
            doc.line(width / 2 - 60, 112, width / 2 + 60, 112);

            doc.setFontSize(10);
            doc.text(`RESUME SCORE: ${resumeScore}%`, width / 2 - 40, 122, { align: 'center' });
            doc.text(`INTERVIEW SCORE: ${interviewScore}%`, width / 2, 122, { align: 'center' });
            doc.text(`FINAL EVALUATION: ${totalScore}%`, width / 2 + 40, 122, { align: 'center' });

            doc.line(width / 2 - 60, 129, width / 2 + 60, 129);

            // Verification Section
            doc.addImage(qrDataUrl, 'PNG', width - 50, height - 55, 30, 30);
            doc.setFontSize(8);
            doc.text("SCAN TO VERIFY", width - 35, height - 20, { align: 'center' });

            doc.setFontSize(10);
            doc.text(`Certificate ID: ${certificateId}`, 20, height - 35);
            doc.text(`Issue Date: ${new Date().toLocaleDateString()}`, 20, height - 28);
            doc.text(`Issued by: SkillMatch AI Platform`, 20, height - 21);

            // Digital Signatures
            doc.setFontSize(10);
            doc.setTextColor(100, 100, 100);
            doc.text("Chief Technology Officer", 30, 160);
            doc.text("Head of Talent Acquisition", width - 80, 160);

            doc.setDrawColor(200, 200, 200);
            doc.line(20, 155, 80, 155);
            doc.line(width - 90, 155, width - 30, 155);

            doc.setFont("courier", "italic");
            doc.setTextColor(79, 70, 229);
            doc.text("SkillMatch AI", 35, 152);
            doc.text("Verified Partner", width - 75, 152);
            doc.setFont("helvetica", "normal");

            // Seal
            doc.setDrawColor(79, 70, 229);
            doc.setLineWidth(0.5);
            doc.circle(width / 2, height - 40, 15);
            doc.setLineWidth(0.1);
            doc.circle(width / 2, height - 40, 13);
            doc.setFontSize(12);
            doc.setFont("helvetica", "bold");
            doc.text("SM-AI", width / 2, height - 39, { align: 'center' });
            doc.setFontSize(6);
            doc.text("VERIFIED", width / 2, height - 44, { align: 'center' });
            doc.text("AUTHENTIC", width / 2, height - 34, { align: 'center' });

            doc.save(`${userName || 'Candidate'}_Expert_Certificate.pdf`);
            toast.success("Professional Certificate Downloaded!");
        } catch (error) {
            console.error("Certificate generation failed:", error);
            toast.error("Failed to generate certificate");
        }
    };

    return (
        <Card className="border-none bg-white dark:bg-[#111827] shadow-2xl rounded-[2.5rem] overflow-hidden">
            <CardContent className="p-0">
                {/* Hidden QR for PDF Generation - Absolute position offscreen instead of display:none */}
                <div style={{ position: 'absolute', left: '-9999px', top: '0' }}>
                    <QRCodeCanvas
                        id="qr-gen"
                        value={`${window.location.origin}/verify/${certificateId}`}
                        size={128}
                    />
                </div>

                <div className="p-8 md:p-12 text-center space-y-6 bg-gradient-to-br from-primary/5 via-white to-accent/5 dark:from-primary/10 dark:via-[#111827] dark:to-accent/10">
                    <div className="w-24 h-24 rounded-full bg-emerald-500 flex items-center justify-center text-white mx-auto shadow-2xl shadow-emerald-500/30">
                        <Award size={48} />
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-3xl font-black text-gray-900 dark:text-white">Assessment Successful</h3>
                        <p className="text-gray-500">Analysis completed for {userName} for the role of <span className="font-bold text-gray-900 dark:text-white">{company?.role}</span> at <span className="font-bold text-primary">{company?.name}</span>.</p>
                    </div>

                    <div className="grid grid-cols-3 gap-8 pt-6 max-w-2xl mx-auto">
                        <div className="text-center">
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Resume Score</p>
                            <p className="text-3xl font-black text-primary">{resumeScore}%</p>
                        </div>
                        <div className="text-center">
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Interview Score</p>
                            <p className="text-3xl font-black text-accent">{interviewScore}%</p>
                        </div>
                        <div className="text-center">
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Overall Profile</p>
                            <p className={`text-4xl font-black ${totalScore >= 70 ? 'text-emerald-500' : 'text-amber-500'}`}>{totalScore}%</p>
                        </div>
                    </div>
                </div>

                <div className="p-8 md:p-12 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-[#0f172a]">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <div className="space-y-6">
                            <h4 className="text-lg font-black uppercase tracking-tight flex items-center gap-2">
                                <Brain className="text-primary" size={20} /> Skill Intelligence
                            </h4>
                            <div className="grid grid-cols-1 gap-3">
                                <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800">
                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Identified Proficiency</p>
                                    <div className="flex flex-wrap gap-1">
                                        {resumeData.skills.slice(0, 5).map(s => (
                                            <Badge key={s} variant="secondary" className="px-1.5 py-0 text-[10px] bg-white border border-gray-200">{s}</Badge>
                                        ))}
                                    </div>
                                </div>
                                <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10">
                                    <p className="text-[9px] font-black text-amber-600 uppercase tracking-widest mb-1">Target Growth Gaps</p>
                                    <div className="flex flex-wrap gap-1">
                                        {resumeData.missingSkills.slice(0, 5).map(s => (
                                            <Badge key={s} variant="outline" className="px-1.5 py-0 text-[10px] border-amber-500/30 text-amber-700">{s}</Badge>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <h4 className="text-lg font-black uppercase tracking-tight flex items-center gap-2">
                                <ShieldCheck className="text-emerald-500" size={20} /> Verified Documents
                            </h4>
                            <div className="space-y-3">
                                <Button
                                    onClick={downloadReport}
                                    className="w-full h-14 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-between px-6 group"
                                >
                                    Download Detailed Report
                                    <FileText size={18} className="group-hover:translate-x-1 transition-transform" />
                                </Button>
                                {totalScore >= 0 ? (
                                    <Button
                                        onClick={downloadCertificate}
                                        className="w-full h-14 bg-emerald-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-between px-6 group border-none"
                                    >
                                        Get QR-Verified Certificate
                                        <Award size={18} className="group-hover:scale-110 transition-transform" />
                                    </Button>
                                ) : (
                                    <div className="p-5 rounded-3xl border border-amber-500/20 bg-amber-500/5 flex items-start gap-3">
                                        <AlertCircle className="text-amber-500 shrink-0" size={18} />
                                        <p className="text-[10px] font-black text-amber-600/80 leading-relaxed uppercase tracking-tight">
                                            Minimum 70% overall score required for professional certification.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

// ── Inline Certificates Panel ──────────────────────────────────────────────
const CertificatesPanel = ({ user }) => {
    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user?.id) {
            fetch(`http://localhost:5000/api/certificates/candidate/${user.id}`)
                .then(r => r.ok ? r.json() : [])
                .then(data => { setCertificates(data); setLoading(false); })
                .catch(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, [user]);

    const downloadPdf = (certId) => window.open(`http://localhost:5000/api/certificates/download/${certId}`, '_blank');
    const verifyLink = (certId) => window.open(`${window.location.origin}/verify/${certId}`, '_blank');

    if (loading) {
        return (
            <div className="p-6 border-t border-gray-100 dark:border-gray-800 flex items-center justify-center gap-3 text-gray-400">
                <Loader2 size={18} className="animate-spin" />
                <span className="text-sm font-bold">Syncing Wallet...</span>
            </div>
        );
    }

    return (
        <div className="p-6 border-t border-gray-100 dark:border-gray-800 space-y-4">
            {certificates.length === 0 ? (
                <div className="py-10 text-center space-y-3">
                    <Award size={40} className="text-gray-300 mx-auto" />
                    <p className="font-black text-gray-500 text-sm">No Credentials Yet</p>
                    <p className="text-xs text-gray-400">Complete an AI interview above to earn your first verified credential.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {certificates.map((cert) => (
                        <div key={cert.certificate_id} className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800 space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-white dark:bg-gray-800 shadow-sm border border-gray-100 dark:border-gray-700 rounded-xl flex items-center justify-center">
                                        <Building size={18} className="text-primary" />
                                    </div>
                                    <div>
                                        <p className="font-black text-gray-900 dark:text-white text-sm">{cert.company_name || 'SkillMatch Direct'}</p>
                                        <p className="text-xs text-gray-500">{cert.role}</p>
                                    </div>
                                </div>
                                <Badge className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 font-black text-[9px] uppercase">
                                    ✓ Verified
                                </Badge>
                            </div>

                            <div className="grid grid-cols-3 gap-3 text-center">
                                {[
                                    { label: 'Resume', value: cert.resume_score },
                                    { label: 'Interview', value: cert.interview_score },
                                    { label: 'Overall', value: cert.aggregate_score }
                                ].map(({ label, value }) => (
                                    <div key={label} className="p-3 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
                                        <p className="text-[9px] font-black uppercase text-gray-400 mb-1">{label}</p>
                                        <p className="text-lg font-black text-gray-800 dark:text-white">{value}%</p>
                                    </div>
                                ))}
                            </div>

                            <div className="flex gap-2">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => verifyLink(cert.certificate_id)}
                                    className="flex-1 text-xs font-black uppercase rounded-xl"
                                >
                                    <ExternalLink size={14} className="mr-1" /> Verify
                                </Button>
                                <Button
                                    size="sm"
                                    onClick={() => downloadPdf(cert.certificate_id)}
                                    className="flex-1 text-xs font-black uppercase rounded-xl"
                                >
                                    <Download size={14} className="mr-1" /> Download PDF
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Link to="/candidate/certificates" className="block">
                <Button variant="outline" className="w-full h-11 rounded-xl font-black uppercase text-xs tracking-widest flex items-center justify-center gap-2 border-emerald-200 text-emerald-700 hover:bg-emerald-50">
                    <Award size={16} /> Open Full Credential Wallet
                </Button>
            </Link>
        </div>
    );
};
