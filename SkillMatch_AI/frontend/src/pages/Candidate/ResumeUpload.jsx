import React, { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import {
    UploadCloud, FileText, CheckCircle2, AlertCircle, Download, Eye, Award,
    ShieldCheck, Bot, Zap, Search, MapPin, Briefcase, CheckSquare, Square,
    ArrowRight, Sparkles, TrendingUp, AlertTriangle, Layers, BookOpen,
    Code, Database, Cloud, Terminal, Cpu, Check, HelpCircle, RefreshCw,
    ExternalLink, ChevronRight, FileCheck, Sliders, Edit3
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useResumeStore } from '../../store/resumeStore';
import { useJobStore } from '../../store/jobStore';
import { resumeService } from '../../services/resumeService';
import { jobService } from '../../services/jobService';
import { notify } from '../../utils/notifications';
import toast from 'react-hot-toast';
import { AIProcessingOverlay } from '../../components/ui/AIProcessingOverlay';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { CardSkeleton } from '../../components/ui/Skeletons';
import { generateVerificationId } from '../../utils/verificationId';
import { downloadCertificateAsPDF } from '../../utils/downloadCertificate';
import { CertificateTemplate } from '../../components/certificate/CertificateTemplate';

export const ResumeUpload = () => {
    const { user } = useAuth();
    const { jobs } = useJobStore();
    const {
        parsedData,
        atsScore,
        categoryScores,
        structuredData,
        detectedSections,
        problems,
        strengths,
        improvements,
        setResumeData,
        certificateData
    } = useResumeStore();

    const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'categories' | 'issues' | 'structured' | 'jobmatch' | 'simulate'
    const [selectedJobId, setSelectedJobId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoadingJobs, setIsLoadingJobs] = useState(false);

    const [file, setFileLocal] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [processStep, setProcessStep] = useState(0);
    const [showCert, setShowCert] = useState(false);
    const [issueFilter, setIssueFilter] = useState('ALL'); // 'ALL' | 'HIGH' | 'MEDIUM' | 'LOW'

    // Simulation state
    const [simText, setSimText] = useState('');
    const [simLoading, setSimLoading] = useState(false);
    const [simResult, setSimResult] = useState(null);

    // Job Match state
    const [jobMatchData, setJobMatchData] = useState(null);
    const [matchingJob, setMatchingJob] = useState(false);

    const candidateId = user?.uid || user?.id;

    useEffect(() => {
        const fetchJobs = async () => {
            if (jobs.length === 0) {
                setIsLoadingJobs(true);
                try {
                    await jobService.getJobs();
                } catch (e) {
                    console.error("Failed to load jobs:", e);
                } finally {
                    setIsLoadingJobs(false);
                }
            }
        };
        fetchJobs();
    }, [jobs.length]);

    const processingSteps = [
        "Ingesting & Validating Resume Document...",
        "Extracting Multi-page Clean Text & Section Headings...",
        "Identifying Canonical Skills & Technical Entities...",
        "Analyzing Experience Metrics & Action Verbs...",
        "Calculating Transparent ATS Category Scores...",
        "Diagnosing Prioritized Improvement Issues..."
    ];

    const onDrop = useCallback(acceptedFiles => {
        if (acceptedFiles?.length > 0) {
            setFileLocal(acceptedFiles[0]);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf'],
            'application/msword': ['.doc'],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
            'text/plain': ['.txt']
        },
        maxFiles: 1
    });

    const handleUploadAndAnalyze = async () => {
        if (!file) {
            notify.error("Please select a resume file (PDF or DOCX)");
            return;
        }

        setIsProcessing(true);
        setProcessStep(0);

        const stepInterval = setInterval(() => {
            setProcessStep(prev => Math.min(prev + 1, processingSteps.length - 1));
        }, 400);

        try {
            const selectedJob = jobs.find(j => (j.id === selectedJobId || j.job_id === selectedJobId));
            const targetSkills = selectedJob?.requiredSkills || [];

            const data = await resumeService.uploadResume(
                file,
                candidateId,
                targetSkills,
                selectedJobId
            );

            clearInterval(stepInterval);
            notify.success("ATS Resume Analysis Complete!");

            // Prepare certificate data
            const verificationId = generateVerificationId();
            const certData = {
                candidateName: user?.name || user?.displayName || "Candidate",
                resumeScore: data.ats_score || data.resume_score || 80,
                aiMatchScore: data.ats_score || data.resume_score || 80,
                verifiedSkills: data.skills || [],
                verificationId,
                verificationUrl: `${window.location.origin}/verify/${verificationId}`
            };

            setResumeData({
                ...data,
                certificate: certData
            });

            if (data.job_match) {
                setJobMatchData(data.job_match);
            }
        } catch (error) {
            clearInterval(stepInterval);
            console.error("Upload error:", error);
            notify.error(error.message || "Failed to analyze resume.");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleRunJobMatch = async (job) => {
        if (!job) return;
        setSelectedJobId(job.id || job.job_id);
        setMatchingJob(true);

        try {
            const res = await jobService.matchJob(job.id || job.job_id, candidateId);
            setJobMatchData(res);
            notify.success(`Matched against ${job.title}!`);
        } catch (err) {
            console.error("Match error:", err);
            // Fallback match calculation based on parsed skills
            const userSkills = (parsedData?.skills || []).map(s => s.toLowerCase());
            const reqSkills = job.requiredSkills || [];
            const matched = reqSkills.filter(s => userSkills.includes(s.toLowerCase()));
            const missing = reqSkills.filter(s => !userSkills.includes(s.toLowerCase()));
            const matchScore = reqSkills.length > 0 ? Math.round((matched.length / reqSkills.length) * 100) : 85;

            setJobMatchData({
                match_score: matchScore,
                matched_skills: matched,
                missing_skills: missing,
                additional_skills: (parsedData?.skills || []).filter(s => !reqSkills.some(rs => rs.toLowerCase() === s.toLowerCase())),
                explanation: `Candidate matches ${matched.length} of ${reqSkills.length} required skills (${matchScore}% coverage).`
            });
        } finally {
            setMatchingJob(false);
        }
    };

    const handleRunSimulation = async () => {
        if (!simText.trim()) {
            notify.error("Please enter resume text to simulate.");
            return;
        }

        setSimLoading(true);
        try {
            const selectedJob = jobs.find(j => (j.id === selectedJobId || j.job_id === selectedJobId));
            const targetSkills = selectedJob?.requiredSkills || [];
            const result = await resumeService.simulateResumeAnalysis(simText, targetSkills);
            setSimResult(result);
            notify.success("Simulation calculated successfully!");
        } catch (e) {
            notify.error(e.message || "Simulation failed.");
        } finally {
            setSimLoading(false);
        }
    };

    const handleDownloadCertificate = async () => {
        const toastId = toast.loading("Generating ATS Certificate Report...");
        const success = await downloadCertificateAsPDF('certificate-content', `SkillMatch-ATS-Certificate.pdf`);
        if (success) toast.success("Downloaded!", { id: toastId });
        else toast.error("Failed to generate PDF", { id: toastId });
    };

    const getScoreTier = (score) => {
        if (score >= 90) return { label: "ATS Exceptional", color: "text-emerald-500", bg: "bg-emerald-500/10", border: "border-emerald-500/20" };
        if (score >= 75) return { label: "ATS Competitive", color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20" };
        if (score >= 50) return { label: "Needs Optimization", color: "text-amber-500", bg: "bg-amber-500/10", border: "border-amber-500/20" };
        return { label: "High ATS Risk", color: "text-rose-500", bg: "bg-rose-500/10", border: "border-rose-500/20" };
    };

    const currentScore = atsScore || parsedData?.ats_score || parsedData?.resume_score || 0;
    const tier = getScoreTier(currentScore);

    const filteredIssues = (problems || parsedData?.problems || []).filter(p => {
        if (issueFilter === 'ALL') return true;
        return p.priority === issueFilter;
    });

    const filteredJobs = jobs.filter(job =>
        (job.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (job.company || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-16">
            <AIProcessingOverlay
                isProcessing={isProcessing}
                steps={processingSteps}
                currentStepIndex={processStep}
            />

            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-100 dark:border-gray-800 pb-6">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <Badge className="bg-primary/10 text-primary border-none font-bold text-xs uppercase tracking-wider px-3 py-1">
                            Core AI Feature
                        </Badge>
                        <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-none font-bold text-xs uppercase tracking-wider px-3 py-1">
                            Deterministic ATS Engine
                        </Badge>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white tracking-tight uppercase">
                        AI Resume <span className="text-primary italic">ATS Analyzer</span>
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Transparent ATS score, NLP entity extraction, categorized problems, and job matching.
                    </p>
                </div>

                {parsedData && (
                    <div className="flex items-center gap-3">
                        <Button onClick={() => setShowCert(true)} variant="outline" className="rounded-xl font-black uppercase text-xs tracking-wider h-11 px-4">
                            <Eye size={16} className="mr-2" /> View Certificate
                        </Button>
                        <Button onClick={handleDownloadCertificate} className="rounded-xl font-black uppercase text-xs tracking-wider h-11 px-4 btn-primary shadow-lg shadow-primary/20">
                            <Download size={16} className="mr-2" /> Download Report
                        </Button>
                    </div>
                )}
            </div>

            {/* Upload Zone Card (Always Accessible) */}
            <Card className="border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl overflow-hidden bg-white/50 dark:bg-cardDark/50 backdrop-blur-sm">
                <CardContent className="p-8">
                    <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
                        <div {...getRootProps()} className={`flex-1 p-8 rounded-2xl cursor-pointer transition-all border-2 border-dashed flex flex-col sm:flex-row items-center gap-6 ${isDragActive ? 'bg-primary/10 border-primary' : 'hover:bg-primary/[0.02] border-gray-200 dark:border-gray-700'}`}>
                            <input {...getInputProps()} />
                            <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0 shadow-inner">
                                <UploadCloud size={32} />
                            </div>
                            <div className="text-center sm:text-left">
                                <h3 className="font-black text-base uppercase text-gray-900 dark:text-white">
                                    {file ? file.name : "Drag & Drop Resume File"}
                                </h3>
                                <p className="text-xs text-gray-500 mt-1">
                                    Supports PDF, DOCX, TXT (Real multi-page NLP extraction, max 16MB)
                                </p>
                                {file && (
                                    <span className="inline-block mt-2 text-[10px] font-black uppercase text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                                        {(file.size / 1024 / 1024).toFixed(2)} MB • Ready for Scan
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                            <Button
                                onClick={handleUploadAndAnalyze}
                                disabled={!file || isProcessing}
                                className="h-14 px-8 rounded-2xl font-black uppercase tracking-widest text-xs btn-primary shadow-xl shadow-primary/20 shrink-0"
                            >
                                <Sparkles size={16} className="mr-2" /> Start ATS Analysis
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Analysis Results View */}
            {parsedData && (
                <div className="space-y-8">
                    {/* Navigation Tabs */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-gray-100 dark:border-gray-800 scrollbar-none">
                        {[
                            { id: 'overview', label: 'ATS Scorecard', icon: <Award size={16} /> },
                            { id: 'categories', label: 'Category Scores', icon: <Layers size={16} /> },
                            { id: 'issues', label: `Issues (${(problems || parsedData.problems || []).length})`, icon: <AlertTriangle size={16} /> },
                            { id: 'structured', label: 'Structured Resume', icon: <FileCheck size={16} /> },
                            { id: 'jobmatch', label: 'Job-Specific Match', icon: <Briefcase size={16} /> },
                            { id: 'simulate', label: 'Improvement Simulator', icon: <Sliders size={16} /> }
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-wider transition-all whitespace-nowrap ${activeTab === tab.id
                                    ? 'bg-primary text-white shadow-lg shadow-primary/20'
                                    : 'bg-white dark:bg-cardDark text-gray-500 hover:text-gray-900 dark:hover:text-white border border-gray-100 dark:border-gray-800'
                                    }`}
                            >
                                {tab.icon}
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Tab 1: Overview & Hero Scorecard */}
                    {activeTab === 'overview' && (
                        <div className="space-y-8">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                {/* Left: Circular ATS Gauge */}
                                <Card className="lg:col-span-1 border-none shadow-xl bg-white dark:bg-cardDark rounded-3xl p-6 flex flex-col items-center justify-center text-center relative overflow-hidden">
                                    <div className="absolute top-4 right-4">
                                        <Badge className={`${tier.bg} ${tier.color} border-none font-black text-[10px] uppercase tracking-widest px-3 py-1`}>
                                            {tier.label}
                                        </Badge>
                                    </div>

                                    <div className="relative w-48 h-48 my-6">
                                        <svg className="w-full h-full transform -rotate-90">
                                            <circle
                                                cx="96" cy="96" r="80"
                                                stroke="currentColor"
                                                strokeWidth="14"
                                                fill="transparent"
                                                className="text-gray-100 dark:text-gray-800"
                                            />
                                            <motion.circle
                                                cx="96" cy="96" r="80"
                                                stroke="currentColor"
                                                strokeWidth="14"
                                                fill="transparent"
                                                strokeDasharray={502}
                                                initial={{ strokeDashoffset: 502 }}
                                                animate={{ strokeDashoffset: 502 - (502 * currentScore) / 100 }}
                                                transition={{ duration: 1.2, ease: "easeOut" }}
                                                className="text-primary"
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                                            <span className="text-5xl font-black text-gray-900 dark:text-white tracking-tight">
                                                {currentScore}
                                            </span>
                                            <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest mt-1">
                                                Out of 100
                                            </span>
                                        </div>
                                    </div>

                                    <h3 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight">
                                        Overall ATS Compatibility
                                    </h3>
                                    <p className="text-xs text-gray-500 mt-2 max-w-xs leading-relaxed">
                                        Deterministic calculation based on 7 weighted quality dimensions, NLP parsing, and ATS readability.
                                    </p>
                                </Card>

                                {/* Right: Category Summary Grid */}
                                <div className="lg:col-span-2 space-y-6">
                                    <Card className="border-none shadow-xl bg-white dark:bg-cardDark rounded-3xl p-6">
                                        <CardHeader className="p-0 pb-4 flex flex-row items-center justify-between">
                                            <div>
                                                <CardTitle className="text-lg font-black uppercase tracking-tight">
                                                    7-Dimension Quality Breakdown
                                                </CardTitle>
                                                <CardDescription className="text-xs text-gray-400">
                                                    Transparent weights stored in centralized engine
                                                </CardDescription>
                                            </div>
                                            <Badge variant="outline" className="text-[10px] font-bold uppercase">
                                                Weights = 100%
                                            </Badge>
                                        </CardHeader>
                                        <CardContent className="p-0 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                                            {[
                                                { key: 'skills', label: 'Skills & Keywords', weight: '25%', score: categoryScores?.skills || 80, icon: <Code size={16} /> },
                                                { key: 'experience', label: 'Experience Impact', weight: '20%', score: categoryScores?.experience || 80, icon: <TrendingUp size={16} /> },
                                                { key: 'structure', label: 'Resume Structure', weight: '15%', score: categoryScores?.structure || 80, icon: <Layers size={16} /> },
                                                { key: 'formatting', label: 'Formatting Hygiene', weight: '10%', score: categoryScores?.formatting || 80, icon: <FileCheck size={16} /> },
                                                { key: 'education', label: 'Education & Credentials', weight: '10%', score: categoryScores?.education || 80, icon: <BookOpen size={16} /> },
                                                { key: 'completeness', label: 'Content Completeness', weight: '10%', score: categoryScores?.completeness || 80, icon: <ShieldCheck size={16} /> },
                                                { key: 'readability', label: 'Readability & Scannability', weight: '10%', score: categoryScores?.readability || 80, icon: <Sparkles size={16} /> }
                                            ].map((cat) => (
                                                <div key={cat.key} className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800/60 flex flex-col justify-between">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <div className="flex items-center gap-2 text-xs font-bold text-gray-700 dark:text-gray-300">
                                                            <span className="text-primary">{cat.icon}</span>
                                                            {cat.label}
                                                        </div>
                                                        <span className="text-[10px] font-black text-gray-400">wt. {cat.weight}</span>
                                                    </div>
                                                    <div className="flex items-baseline justify-between mt-2">
                                                        <span className="text-2xl font-black text-gray-900 dark:text-white">
                                                            {cat.score}<span className="text-xs text-gray-400 font-normal">/100</span>
                                                        </span>
                                                        <div className="w-24 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                                            <div
                                                                className={`h-full rounded-full ${cat.score >= 80 ? 'bg-emerald-500' : cat.score >= 60 ? 'bg-primary' : 'bg-amber-500'}`}
                                                                style={{ width: `${cat.score}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </CardContent>
                                    </Card>

                                    {/* Strengths Card */}
                                    <Card className="border-none shadow-xl bg-white dark:bg-cardDark rounded-3xl p-6">
                                        <CardHeader className="p-0 pb-4">
                                            <CardTitle className="text-sm font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                                                <CheckCircle2 size={18} /> Evidence-Backed Strengths Detected
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="p-0 space-y-3">
                                            {(strengths || parsedData.strengths || []).map((st, i) => (
                                                <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 text-xs font-bold text-emerald-900 dark:text-emerald-200">
                                                    <Check size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                                                    <span>{st}</span>
                                                </div>
                                            ))}
                                        </CardContent>
                                    </Card>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tab 2: Detailed Category Scores */}
                    {activeTab === 'categories' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[
                                {
                                    title: "Formatting & Layout",
                                    score: categoryScores?.formatting || 80,
                                    desc: "Assesses visual design, symbol density, margin balance, and absence of multi-column table traps that hinder ATS parsers.",
                                    tip: "Maintain a clean, single-column layout with consistent bullet formatting."
                                },
                                {
                                    title: "Resume Structure",
                                    score: categoryScores?.structure || 80,
                                    desc: "Verifies standard header recognition: Contact, Professional Summary, Technical Skills, Experience, Education, and Projects.",
                                    tip: "Ensure all standard section headings are clearly demarcated."
                                },
                                {
                                    title: "Skills & Keywords",
                                    score: categoryScores?.skills || 80,
                                    desc: "Evaluates the breadth and density of verified programming languages, frameworks, cloud tools, and databases.",
                                    tip: "Group skills into clear categories (Languages, Frameworks, Cloud, Databases)."
                                },
                                {
                                    title: "Experience Impact",
                                    score: categoryScores?.experience || 80,
                                    desc: "Analyzes presence of actionable achievements, strong action verbs, and quantifiable metrics (%, $, latency, scale).",
                                    tip: "Add measurable numbers and business results to every bullet point."
                                },
                                {
                                    title: "Education & Credentials",
                                    score: categoryScores?.education || 80,
                                    desc: "Verifies degree title, accredited academic institution, field of study, and industry certifications.",
                                    tip: "Include graduation year, field of study, and verified professional certifications."
                                },
                                {
                                    title: "Content Completeness",
                                    score: categoryScores?.completeness || 80,
                                    desc: "Checks for complete contact info (Email, Phone, LinkedIn/GitHub links) and ideal word count (400-800 words).",
                                    tip: "Always include accessible links to code repositories or portfolio."
                                },
                                {
                                    title: "Readability & Scannability",
                                    score: categoryScores?.readability || 80,
                                    desc: "Measures average sentence length, concise bullet phrasing, active voice, and typography hygiene.",
                                    tip: "Keep bullets concise (10-25 words) starting with strong active verbs."
                                }
                            ].map((cat, idx) => (
                                <Card key={idx} className="border-none shadow-lg bg-white dark:bg-cardDark rounded-3xl p-6 flex flex-col justify-between">
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <h3 className="font-black text-sm uppercase text-gray-900 dark:text-white">{cat.title}</h3>
                                            <span className="text-2xl font-black text-primary">{cat.score}%</span>
                                        </div>
                                        <div className="w-full bg-gray-100 dark:bg-gray-800 h-2.5 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full ${cat.score >= 80 ? 'bg-emerald-500' : cat.score >= 60 ? 'bg-primary' : 'bg-amber-500'}`}
                                                style={{ width: `${cat.score}%` }}
                                            />
                                        </div>
                                        <p className="text-xs text-gray-500 leading-relaxed">{cat.desc}</p>
                                    </div>
                                    <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800">
                                        <p className="text-[11px] font-bold text-gray-400 flex items-start gap-1">
                                            <Sparkles size={14} className="text-accent shrink-0 mt-0.5" />
                                            <span><strong>Optimization Tip:</strong> {cat.tip}</span>
                                        </p>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}

                    {/* Tab 3: Resume Issues & Actionable Fixes */}
                    {activeTab === 'issues' && (
                        <div className="space-y-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl font-black uppercase text-gray-900 dark:text-white">
                                        Diagnosed Resume Weaknesses
                                    </h2>
                                    <p className="text-xs text-gray-500">
                                        Actionable, non-hallucinated improvements ranked by ATS impact priority.
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map((p) => (
                                        <button
                                            key={p}
                                            onClick={() => setIssueFilter(p)}
                                            className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-all ${issueFilter === p
                                                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                                                : 'bg-gray-100 dark:bg-gray-800 text-gray-500 hover:text-gray-900'
                                                }`}
                                        >
                                            {p} Priority
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {filteredIssues.length > 0 ? (
                                <div className="space-y-4">
                                    {filteredIssues.map((issue, idx) => (
                                        <Card key={idx} className="border-none shadow-md bg-white dark:bg-cardDark rounded-2xl overflow-hidden">
                                            <div className="p-6 space-y-4">
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                                    <div className="flex items-center gap-3">
                                                        <Badge className={`font-black text-[10px] uppercase tracking-widest px-3 py-1 border-none ${issue.priority === 'HIGH' ? 'bg-rose-500/10 text-rose-600' :
                                                            issue.priority === 'MEDIUM' ? 'bg-amber-500/10 text-amber-600' :
                                                                'bg-blue-500/10 text-blue-600'
                                                            }`}>
                                                            {issue.priority} PRIORITY
                                                        </Badge>
                                                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{issue.category}</span>
                                                    </div>
                                                </div>

                                                <div>
                                                    <h4 className="text-base font-black text-gray-900 dark:text-white">
                                                        {issue.problem}
                                                    </h4>
                                                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                                                        <strong>Why it matters:</strong> {issue.why_it_matters}
                                                    </p>
                                                </div>

                                                <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 flex items-start gap-3">
                                                    <Zap size={16} className="text-primary shrink-0 mt-0.5" />
                                                    <p className="text-xs font-bold text-primary leading-relaxed">
                                                        <strong>Recommended Fix:</strong> {issue.how_to_improve}
                                                    </p>
                                                </div>
                                            </div>
                                        </Card>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-12 text-center bg-white dark:bg-cardDark rounded-3xl border border-gray-100 dark:border-gray-800">
                                    <CheckCircle2 size={48} className="text-emerald-500 mx-auto mb-4" />
                                    <h3 className="text-lg font-black uppercase">No {issueFilter} Priority Issues Detected!</h3>
                                    <p className="text-xs text-gray-500 mt-1">Your resume demonstrates excellent alignment in this category.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tab 4: Structured Resume Representation */}
                    {activeTab === 'structured' && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Contact Card */}
                                <Card className="border-none shadow-md bg-white dark:bg-cardDark rounded-3xl p-6">
                                    <CardHeader className="p-0 pb-4">
                                        <CardTitle className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2">
                                            <ShieldCheck size={18} /> Extracted Contact Information
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="p-0 space-y-2 text-xs">
                                        <p><strong>Name:</strong> {structuredData?.contact?.name || user?.name || "Candidate"}</p>
                                        <p><strong>Email:</strong> {structuredData?.contact?.email || user?.email || "Not Detected"}</p>
                                        <p><strong>Phone:</strong> {structuredData?.contact?.phone || "Not Detected"}</p>
                                        <p><strong>LinkedIn:</strong> {structuredData?.contact?.linkedin || "Not Provided"}</p>
                                        <p><strong>GitHub:</strong> {structuredData?.contact?.github || "Not Provided"}</p>
                                        <p><strong>Portfolio:</strong> {structuredData?.contact?.portfolio || "Not Provided"}</p>
                                    </CardContent>
                                </Card>

                                {/* Summary Card */}
                                <Card className="border-none shadow-md bg-white dark:bg-cardDark rounded-3xl p-6">
                                    <CardHeader className="p-0 pb-4">
                                        <CardTitle className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2">
                                            <BookOpen size={18} /> Professional Summary
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="p-0 text-xs text-gray-600 dark:text-gray-300 leading-relaxed italic">
                                        "{structuredData?.summary || "No explicit summary section detected. Consider adding a 2-3 sentence overview."}"
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Categorized Skills */}
                            <Card className="border-none shadow-md bg-white dark:bg-cardDark rounded-3xl p-6">
                                <CardHeader className="p-0 pb-4">
                                    <CardTitle className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2">
                                        <Code size={18} /> Categorized Technical Skills ({parsedData?.skills?.length || 0})
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-0 space-y-4">
                                    {structuredData?.skills?.by_category && Object.keys(structuredData.skills.by_category).length > 0 ? (
                                        Object.entries(structuredData.skills.by_category).map(([catName, skillList]) => (
                                            <div key={catName} className="space-y-2">
                                                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 block">{catName}</span>
                                                <div className="flex flex-wrap gap-2">
                                                    {skillList.map((sk, i) => (
                                                        <Badge key={i} variant="secondary" className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-xs font-bold text-gray-800 dark:text-gray-200">
                                                            {sk}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="flex flex-wrap gap-2">
                                            {(parsedData?.skills || []).map((sk, i) => (
                                                <Badge key={i} variant="secondary" className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-xs font-bold text-gray-800 dark:text-gray-200">
                                                    {sk}
                                                </Badge>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Structured Experience with Metrics */}
                            <Card className="border-none shadow-md bg-white dark:bg-cardDark rounded-3xl p-6">
                                <CardHeader className="p-0 pb-4">
                                    <CardTitle className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2">
                                        <Briefcase size={18} /> Work Experience & Detected Quantifiable Impact
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-0 space-y-4">
                                    {structuredData?.experience && structuredData.experience.length > 0 ? (
                                        structuredData.experience.map((exp, i) => (
                                            <div key={i} className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800 space-y-2">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <h4 className="font-black text-sm text-gray-900 dark:text-white">{exp.title}</h4>
                                                        <p className="text-xs font-bold text-gray-500">{exp.company} {exp.dates && `• ${exp.dates}`}</p>
                                                    </div>
                                                    {exp.metrics_found && exp.metrics_found.length > 0 && (
                                                        <Badge className="bg-emerald-500/10 text-emerald-600 border-none font-bold text-[10px]">
                                                            {exp.metrics_found.length} Metrics Detected
                                                        </Badge>
                                                    )}
                                                </div>
                                                {exp.bullets && exp.bullets.length > 0 && (
                                                    <ul className="list-disc list-inside text-xs text-gray-600 dark:text-gray-300 space-y-1 pt-2">
                                                        {exp.bullets.map((b, bi) => (
                                                            <li key={bi} className="leading-relaxed">{b}</li>
                                                        ))}
                                                    </ul>
                                                )}
                                                {exp.metrics_found && exp.metrics_found.length > 0 && (
                                                    <div className="pt-2 flex items-center gap-2">
                                                        <span className="text-[10px] font-black uppercase text-emerald-600">Quantifiable Metrics:</span>
                                                        {exp.metrics_found.map((m, mi) => (
                                                            <Badge key={mi} variant="outline" className="text-[9px] font-bold border-emerald-200 text-emerald-600">
                                                                {m}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-xs text-gray-500 italic">No structured experience entries parsed.</p>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {/* Tab 5: Job-Specific Match & Skill Gap */}
                    {activeTab === 'jobmatch' && (
                        <div className="space-y-6">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl font-black uppercase text-gray-900 dark:text-white">
                                        Job-Specific ATS Matcher
                                    </h2>
                                    <p className="text-xs text-gray-500">
                                        Select any open job role to calculate TF-IDF similarity, skill coverage, and missing competencies.
                                    </p>
                                </div>
                                <div className="relative w-full md:w-72">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                    <Input
                                        placeholder="Search jobs..."
                                        className="pl-9 h-11 rounded-xl"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                            </div>

                            {/* Job Match Score Result */}
                            {jobMatchData && (
                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                                    <Card className="border-none shadow-xl bg-gradient-to-r from-primary to-blue-600 text-white rounded-3xl p-6">
                                        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                                            <div>
                                                <span className="text-[10px] font-black uppercase tracking-widest text-white/70 block mb-1">
                                                    Target Match Score
                                                </span>
                                                <h3 className="text-3xl font-black">{jobMatchData.match_score}% Compatibility</h3>
                                                <p className="text-xs text-white/80 mt-2 max-w-xl leading-relaxed">
                                                    {jobMatchData.explanation}
                                                </p>
                                            </div>
                                            <div className="flex gap-4 text-center">
                                                <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-sm">
                                                    <span className="text-xs font-bold text-white/70 uppercase block">Matched</span>
                                                    <span className="text-3xl font-black text-emerald-300">
                                                        {jobMatchData.matched_skills?.length || 0}
                                                    </span>
                                                </div>
                                                <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-sm">
                                                    <span className="text-xs font-bold text-white/70 uppercase block">Missing</span>
                                                    <span className="text-3xl font-black text-rose-300">
                                                        {jobMatchData.missing_skills?.length || 0}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-6 pt-4 border-t border-white/20 grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {jobMatchData.matched_skills?.length > 0 && (
                                                <div>
                                                    <span className="text-[10px] font-black uppercase text-emerald-300 block mb-2">Matched Competencies:</span>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {jobMatchData.matched_skills.map((s, i) => (
                                                            <span key={i} className="px-2.5 py-1 bg-emerald-400/20 text-emerald-200 rounded-lg text-xs font-bold">
                                                                {s}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            {jobMatchData.missing_skills?.length > 0 && (
                                                <div>
                                                    <span className="text-[10px] font-black uppercase text-rose-300 block mb-2">Missing Target Skills:</span>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {jobMatchData.missing_skills.map((s, i) => (
                                                            <span key={i} className="px-2.5 py-1 bg-rose-400/20 text-rose-200 rounded-lg text-xs font-bold">
                                                                {s}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </Card>
                                </motion.div>
                            )}

                            {/* Job Selection Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {isLoadingJobs ? (
                                    <CardSkeleton count={6} />
                                ) : filteredJobs.map(job => (
                                    <Card
                                        key={job.id}
                                        className={`cursor-pointer transition-all rounded-2xl border-2 ${selectedJobId === job.id ? 'border-primary bg-primary/5 shadow-lg' : 'hover:border-primary/40'}`}
                                        onClick={() => handleRunJobMatch(job)}
                                    >
                                        <CardContent className="p-5 space-y-3">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h4 className="font-black text-sm text-gray-900 dark:text-white">{job.title}</h4>
                                                    <p className="text-xs font-bold text-gray-500 uppercase">{job.company}</p>
                                                </div>
                                                <Button size="sm" variant={selectedJobId === job.id ? "default" : "outline"} className="text-[10px] uppercase font-black">
                                                    {selectedJobId === job.id ? "Active Match" : "Select"}
                                                </Button>
                                            </div>
                                            <div className="flex flex-wrap gap-1">
                                                {(job.requiredSkills || []).slice(0, 3).map((s, i) => (
                                                    <Badge key={i} variant="outline" className="text-[9px] font-bold">{s}</Badge>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Tab 6: Live Simulation & Preview */}
                    {activeTab === 'simulate' && (
                        <div className="space-y-6">
                            <div>
                                <h2 className="text-2xl font-black uppercase text-gray-900 dark:text-white">
                                    Resume ATS Improvement Simulator
                                </h2>
                                <p className="text-xs text-gray-500">
                                    Edit or paste modified resume text to test score improvements before final submission.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <Card className="border-none shadow-md bg-white dark:bg-cardDark rounded-3xl p-6 space-y-4">
                                    <div className="flex justify-between items-center">
                                        <h4 className="font-black text-xs uppercase tracking-widest text-primary">Resume Text Editor</h4>
                                        <span className="text-[10px] text-gray-400">{simText.split(/\s+/).filter(Boolean).length} words</span>
                                    </div>
                                    <textarea
                                        rows={14}
                                        value={simText}
                                        onChange={(e) => setSimText(e.target.value)}
                                        placeholder="Paste or write your updated resume text here to test ATS score changes in real time..."
                                        className="w-full p-4 text-xs font-mono rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary leading-relaxed"
                                    />
                                    <Button
                                        onClick={handleRunSimulation}
                                        disabled={simLoading || !simText.trim()}
                                        className="w-full h-12 rounded-xl font-black uppercase text-xs btn-primary shadow-lg shadow-primary/20"
                                    >
                                        {simLoading ? "Calculating AI Simulation..." : "Re-Calculate Simulated ATS Score"}
                                    </Button>
                                </Card>

                                <Card className="border-none shadow-md bg-white dark:bg-cardDark rounded-3xl p-6">
                                    <h4 className="font-black text-xs uppercase tracking-widest text-primary mb-4">Simulation Results</h4>
                                    {simResult ? (
                                        <div className="space-y-6">
                                            <div className="p-6 rounded-2xl bg-primary/10 border border-primary/20 text-center">
                                                <span className="text-[10px] font-black uppercase tracking-widest text-primary block">Simulated Score</span>
                                                <span className="text-5xl font-black text-primary">{simResult.ats_score}/100</span>
                                                <p className="text-xs text-gray-500 mt-2">
                                                    Current Score: {currentScore} → Simulated: {simResult.ats_score}
                                                    {simResult.ats_score > currentScore ? (
                                                        <span className="text-emerald-500 font-bold ml-2">(+{simResult.ats_score - currentScore} pts gain)</span>
                                                    ) : null}
                                                </p>
                                            </div>

                                            <div className="grid grid-cols-2 gap-3 text-xs">
                                                {Object.entries(simResult.category_scores || {}).map(([k, v]) => (
                                                    <div key={k} className="p-3 bg-gray-50 dark:bg-gray-800/40 rounded-xl flex justify-between">
                                                        <span className="capitalize text-gray-600 dark:text-gray-300 font-bold">{k}:</span>
                                                        <span className="font-black">{v}%</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="h-64 flex flex-col items-center justify-center text-center text-gray-400 text-xs">
                                            <Sliders size={36} className="mb-2 opacity-50" />
                                            <span>Enter updated resume text on the left and click calculate to preview your new ATS score.</span>
                                        </div>
                                    )}
                                </Card>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Certificate Template Modal */}
            {showCert && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl p-4 animate-in fade-in zoom-in duration-300" onClick={() => setShowCert(false)}>
                    <div className="relative max-w-5xl w-full flex flex-col items-center" onClick={e => e.stopPropagation()}>
                        <button className="absolute -top-12 right-0 text-white hover:text-primary transition-colors font-black uppercase tracking-widest text-[10px] flex items-center gap-2" onClick={() => setShowCert(false)}>
                            Close <AlertCircle size={20} className="rotate-45" />
                        </button>
                        <div className="scale-[0.4] sm:scale-[0.5] md:scale-[0.7] lg:scale-[0.9] xl:scale-100 transition-all origin-top">
                            <CertificateTemplate data={certificateData} id="certificate-content" />
                        </div>
                    </div>
                </div>
            )}

            {/* Hidden Certificate target for PDF download */}
            <div className="fixed left-[-9999px] top-[-9999px]">
                {certificateData && <CertificateTemplate data={certificateData} id="certificate-content" />}
            </div>
        </div>
    );
};