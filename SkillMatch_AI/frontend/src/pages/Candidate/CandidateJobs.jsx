import { useEffect, useState } from 'react';
import { useJobStore } from '../../store/jobStore';
import { jobService } from '../../services/jobService';
import { useResumeStore } from '../../store/resumeStore';
import { useAuth } from '../../hooks/useAuth';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { MapPin, DollarSign, Briefcase, CheckCircle2, Search, ArrowRight, Loader2 } from 'lucide-react';
import { Input } from '../../components/ui/Input';
import { CardSkeleton } from '../../components/ui/Skeletons';
import { notify } from '../../utils/notifications';

export const CandidateJobs = () => {
    const { user } = useAuth();
    const { jobs, applications } = useJobStore();
    const { parsedData } = useResumeStore();
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [applyingId, setApplyingId] = useState(null);

    const candidateId = user?.uid || user?.id;

    useEffect(() => {
        const fetchJobs = async () => {
            setIsLoading(true);
            try {
                await jobService.getJobs();
            } catch (error) {
                notify.error("Failed to load real-time jobs from backend");
            } finally {
                setIsLoading(false);
            }
        };
        fetchJobs();
    }, []);

    const handleApply = async (jobId) => {
        if (!candidateId) {
            notify.error("Please sign in to apply");
            return;
        }
        setApplyingId(jobId);
        try {
            await jobService.applyForJob(jobId, candidateId);
            notify.success("Application submitted successfully!");
        } catch (error) {
            notify.error(error.message || "Failed to submit application");
        } finally {
            setApplyingId(null);
        }
    };

    const isApplied = (jobId) => {
        return (applications || []).some(app => (app.jobId === jobId || app.job_id === jobId));
    };

    const calculateMatchScore = (jobSkills) => {
        if (!parsedData?.skills || parsedData.skills.length === 0) return 80;
        if (!jobSkills || jobSkills.length === 0) return 75;
        const userSkillsLower = parsedData.skills.map(s => s.toLowerCase());
        const matchCount = jobSkills.filter(skill => userSkillsLower.includes(skill.toLowerCase())).length;
        const score = Math.round((matchCount / jobSkills.length) * 100);
        return Math.max(score, 50);
    };

    const filteredJobs = (jobs || []).filter(job =>
        (job.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (job.company || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (job.description || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Job Recommendations</h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        {parsedData ? "AI-curated matches based on your latest resume." : "Top roles matching your profile."}
                    </p>
                </div>
                <div className="relative w-full md:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <Input
                        placeholder="Search jobs or companies..."
                        className="pl-10"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {isLoading ? (
                    <CardSkeleton count={6} />
                ) : filteredJobs.length > 0 ? (
                    filteredJobs.map((job) => (
                        <Card key={job.id} className="flex flex-col hover:border-primary/30 transition-colors">
                            <CardHeader className="pb-4">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center font-bold text-lg text-primary">
                                        {job.company.charAt(0)}
                                    </div>
                                    <Badge
                                        variant={calculateMatchScore(job.requiredSkills) >= 80 ? 'success' : 'primary'}
                                    >
                                        {calculateMatchScore(job.requiredSkills)}% Match
                                    </Badge>
                                </div>
                                <CardTitle className="text-lg">{job.title}</CardTitle>
                                <CardDescription className="font-medium text-gray-700 dark:text-gray-300">
                                    {job.company}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="flex-1">
                                <div className="space-y-2 mb-4 text-sm text-gray-600 dark:text-gray-400">
                                    <div className="flex items-center gap-2">
                                        <MapPin size={16} /> {job.location}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Briefcase size={16} /> {job.experience}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <DollarSign size={16} /> {job.salary}
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {job.requiredSkills.slice(0, 3).map((skill, idx) => (
                                        <Badge key={idx} variant="outline" className="text-xs bg-white dark:bg-gray-800">
                                            {skill}
                                        </Badge>
                                    ))}
                                    {job.requiredSkills.length > 3 && (
                                        <Badge variant="outline" className="text-xs">+{job.requiredSkills.length - 3}</Badge>
                                    )}
                                </div>
                            </CardContent>
                            <CardFooter className="pt-0">
                                {isApplied(job.id) ? (
                                    <Button variant="outline" className="w-full text-green-600 border-green-200 bg-green-50 dark:bg-green-900/20 dark:text-green-400 dark:border-green-500/30" disabled>
                                        <CheckCircle2 size={16} className="mr-2" /> Applied
                                    </Button>
                                ) : (
                                    <Button className="w-full group" onClick={() => handleApply(job.id)}>
                                        Apply Now <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
                                    </Button>
                                )}
                            </CardFooter>
                        </Card>
                    ))
                ) : (
                    <div className="col-span-full py-12 text-center text-gray-500">
                        No jobs found matching your criteria.
                    </div>
                )}
            </div>
        </div>
    );
};
