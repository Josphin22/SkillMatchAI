import { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/ui/Table';
import { Search, FileText, UserCheck, Bot, User, XCircle, ShieldAlert, ExternalLink, ShieldCheck, Loader2, Award, Calendar, RefreshCw } from 'lucide-react';
import { jobService } from '../../services/jobService';
import { certificateService } from '../../services/certificateService';
import toast from 'react-hot-toast';
import { Modal } from '../../components/ui/Modal';

export const Candidates = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [rejectingCandidate, setRejectingCandidate] = useState(null);
    const [hasViewedCert, setHasViewedCert] = useState(false);

    const fetchApplications = async () => {
        setLoading(true);
        try {
            // Live application data belonging to recruiter
            const data = await jobService.getRecruiterApplications();
            setApplications(data || []);
        } catch (err) {
            console.error("Failed to load applications:", err);
            toast.error("Failed to load recruiter applications pipeline");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, []);

    const filteredApplications = applications.filter(app =>
        (app.candidate_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (app.job_title || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleUpdateStatus = async (appId, name, newStatus) => {
        try {
            await toast.promise(
                jobService.updateApplicationStatus(appId, newStatus),
                {
                    loading: `Moving ${name} to ${newStatus}...`,
                    success: `${name} is now ${newStatus}!`,
                    error: (err) => err.message || `Failed to update status for ${name}`
                }
            );
            fetchApplications();
        } catch (error) {
            console.error(error);
        }
    };

    const handleIssueCertificate = async (candidateId, name) => {
        try {
            await toast.promise(
                certificateService.issueCertificate({ candidate_id: candidateId }),
                {
                    loading: `Issuing certificate for ${name}...`,
                    success: `Certificate successfully issued for ${name}!`,
                    error: (err) => err.message || `Failed to issue certificate for ${name}`
                }
            );
        } catch (error) {
            console.error("Failed to issue certificate:", error);
        }
    };

    const handleRejectClick = (app) => {
        if (app.match_score >= 70) {
            setRejectingCandidate(app);
            setHasViewedCert(false);
        } else {
            handleUpdateStatus(app.application_id, app.candidate_name, 'Rejected');
        }
    };

    const confirmRejection = () => {
        if (!hasViewedCert) {
            toast.error("Please verify candidate skills before rejection.");
            return;
        }
        handleUpdateStatus(rejectingCandidate.application_id, rejectingCandidate.candidate_name, 'Rejected');
        setRejectingCandidate(null);
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black tracking-tight text-gray-900 dark:text-white uppercase">Candidate Pipeline</h1>
                    <p className="text-gray-500 dark:text-gray-400">AI-ranked applicant reviews for your jobs.</p>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                    <div className="relative w-full sm:w-80">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <Input
                            placeholder="Search applicants or roles..."
                            className="pl-10 border-gray-200 focus:ring-primary"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <Button onClick={fetchApplications} className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600">
                        <RefreshCw size={18} />
                    </Button>
                </div>
            </div>

            <Card>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                <TableHead>Candidate</TableHead>
                                <TableHead>Job Role</TableHead>
                                <TableHead className="text-center">Resume Score</TableHead>
                                <TableHead className="text-center">Interview Score</TableHead>
                                <TableHead className="text-center">Match Score</TableHead>
                                <TableHead className="text-center">Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-12 text-gray-500">
                                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
                                        Loading candidate applications...
                                    </TableCell>
                                </TableRow>
                            ) : filteredApplications.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-12 text-gray-500">
                                        No active applications found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredApplications.map((app) => (
                                    <TableRow key={app.application_id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold shadow-sm">
                                                    {app.candidate_name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-gray-900 dark:text-gray-100">{app.candidate_name}</div>
                                                    <div className="text-xs text-gray-400">Applied: {new Date(app.applied_at).toLocaleDateString()}</div>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium text-gray-700 dark:text-gray-300 mb-1">{app.job_title}</div>
                                            <div className="flex flex-wrap gap-1">
                                                {app.skills.slice(0, 3).map(skill => (
                                                    <span key={skill} className="text-[10px] px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700">
                                                        {skill}
                                                    </span>
                                                ))}
                                                {app.skills.length > 3 && <span className="text-[10px] text-gray-400">+{app.skills.length - 3}</span>}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-center font-bold text-gray-700 dark:text-gray-200">
                                            {app.resume_score}%
                                        </TableCell>
                                        <TableCell className="text-center font-bold text-gray-700 dark:text-gray-200">
                                            {app.interview_score ? `${app.interview_score}%` : 'N/A'}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <Badge variant="success" className="bg-primary/10 text-primary border-primary/20 uppercase font-black">
                                                {app.match_score}% Match
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-center font-bold">
                                            <Badge className={app.status === 'Selected' ? 'bg-green-100 text-green-800 border-green-200' : app.status === 'Rejected' ? 'bg-red-100 text-red-800 border-red-200' : 'bg-blue-100 text-blue-800 border-blue-200'}>
                                                {app.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2 items-center">
                                                {/* Action controls based on state machine */}
                                                {app.status === 'Applied' && (
                                                    <Button
                                                        size="sm"
                                                        className="h-8 rounded-xl font-bold bg-primary hover:bg-primaryDark text-white text-xs"
                                                        onClick={() => handleUpdateStatus(app.application_id, app.candidate_name, 'Under Review')}
                                                    >
                                                        Review
                                                    </Button>
                                                )}
                                                {app.status === 'Under Review' && (
                                                    <>
                                                        <Button
                                                            size="sm"
                                                            className="h-8 rounded-xl font-bold bg-green-600 hover:bg-green-700 text-white text-xs"
                                                            onClick={() => handleUpdateStatus(app.application_id, app.candidate_name, 'Shortlisted')}
                                                        >
                                                            Shortlist
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            className="h-8 rounded-xl font-bold text-red-500 hover:bg-red-50 text-xs"
                                                            onClick={() => handleRejectClick(app)}
                                                        >
                                                            Reject
                                                        </Button>
                                                    </>
                                                )}
                                                {app.status === 'Shortlisted' && (
                                                    <Button
                                                        size="sm"
                                                        className="h-8 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white text-xs"
                                                        onClick={() => handleUpdateStatus(app.application_id, app.candidate_name, 'Interview')}
                                                    >
                                                        Interview
                                                    </Button>
                                                )}
                                                {app.status === 'Interview' && (
                                                    <>
                                                        <Button
                                                            size="sm"
                                                            className="h-8 rounded-xl font-bold bg-green-600 hover:bg-green-700 text-white text-xs"
                                                            onClick={() => handleUpdateStatus(app.application_id, app.candidate_name, 'Selected')}
                                                        >
                                                            Select
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            className="h-8 rounded-xl font-bold text-red-500 hover:bg-red-50 text-xs"
                                                            onClick={() => handleRejectClick(app)}
                                                        >
                                                            Reject
                                                        </Button>
                                                    </>
                                                )}
                                                
                                                {app.status === 'Selected' && (
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="h-8 rounded-xl font-bold gap-1 border-indigo-200 text-indigo-600 hover:bg-indigo-50 text-xs"
                                                        onClick={() => handleIssueCertificate(app.candidate_id, app.candidate_name)}
                                                    >
                                                        <Award size={14} />
                                                        Issue Cert
                                                    </Button>
                                                )}
                                                
                                                {(app.status === 'Rejected' || app.status === 'Selected') && (
                                                    <span className="text-xs text-gray-400 font-semibold italic">Pipeline End</span>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </Card>

            {/* Bias Mitigation Modal */}
            <Modal
                isOpen={!!rejectingCandidate}
                onClose={() => setRejectingCandidate(null)}
                title="Bias Mitigation Check"
            >
                {rejectingCandidate && (
                    <div className="space-y-6">
                        <div className="p-4 bg-accent/5 border border-accent/20 rounded-2xl flex items-start gap-4">
                            <div className="p-2 bg-white rounded-xl shadow-sm border border-accent/10">
                                <ShieldAlert className="text-accent" size={24} />
                            </div>
                            <div>
                                <h3 className="font-black text-gray-900 uppercase text-xs tracking-tight">Fair Hiring Protection Active</h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    Our AI has flagged <span className="font-bold text-gray-900">{rejectingCandidate.candidate_name}</span> as a high-potential match ({rejectingCandidate.match_score}%).
                                    To ensure objective hiring, you must verify their SkillMatch AI Verified Certificate before rejecting.
                                </p>
                            </div>
                        </div>

                        <div className="bg-gray-50 dark:bg-gray-800/50 p-6 rounded-3xl border border-gray-100 dark:border-gray-800">
                            <div className="flex justify-between items-center mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-white dark:bg-gray-900 rounded-2xl shadow-xl flex items-center justify-center border border-primary/10">
                                        <ShieldCheck className="text-primary" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">SkillMatch ID</p>
                                        <p className="text-sm font-bold text-gray-900 dark:text-white">SM-AI-VERIFIED</p>
                                    </div>
                                </div>
                                <Button
                                    variant="outline"
                                    className={`rounded-xl h-10 gap-2 font-bold ${hasViewedCert ? 'bg-primary/5 border-primary/20 text-primary' : ''}`}
                                    onClick={() => {
                                        setHasViewedCert(true);
                                        toast.success("Certificate Intelligence Verified");
                                    }}
                                >
                                    {hasViewedCert ? <ShieldCheck className="text-emerald-500" size={16} /> : <ExternalLink size={16} />}
                                    {hasViewedCert ? 'Verified' : 'View Certificate'}
                                </Button>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="text-center p-3 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
                                    <span className="block text-2xl font-black text-primary">{rejectingCandidate.resume_score}%</span>
                                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tight">Objective Baseline</span>
                                </div>
                                <div className="text-center p-3 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
                                    <span className="block text-2xl font-black text-accent">{rejectingCandidate.match_score}%</span>
                                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tight">Neural Resonance</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3 pt-4">
                            <Button
                                variant="outline"
                                className="flex-1 rounded-xl font-bold h-12"
                                onClick={() => setRejectingCandidate(null)}
                            >
                                Back to Pipeline
                            </Button>
                            <Button
                                className={`flex-1 rounded-xl font-bold h-12 transition-all ${hasViewedCert ? 'bg-gray-900 hover:bg-gray-800 text-white' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                                onClick={confirmRejection}
                                disabled={!hasViewedCert}
                            >
                                Confirm Rejection
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};
