import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useJobStore } from '../../store/jobStore';
import { jobService } from '../../services/jobService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Users, UserCheck, Video, LineChart, Zap, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCandidateStore } from '../../store/candidateStore';

export const RecruiterDashboard = () => {
    const { user } = useAuth();
    const { jobs } = useJobStore();
    const { shortlisted } = useCandidateStore();
    const [candidates, setCandidates] = useState([]);
    const [jobCount, setJobCount] = useState(0);
    const [loading, setLoading] = useState(true);

    const recruiterId = user?.uid || user?.id;

    useEffect(() => {
        const fetchDashboardData = async () => {
            setLoading(true);
            try {
                const [jobsList, allCandidates, count] = await Promise.all([
                    jobService.getJobs().catch(() => []),
                    jobService.getAllCandidates().catch(() => []),
                    recruiterId ? jobService.getRecruiterJobCount(recruiterId).catch(() => 0) : 0
                ]);
                setCandidates(allCandidates || []);
                setJobCount(count || (jobsList ? jobsList.length : 0));
            } catch (err) {
                console.error("Recruiter dashboard fetch failed", err);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, [recruiterId]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Recruiter Overview</h1>
                <p className="text-gray-500 dark:text-gray-400">Manage your postings and monitor candidate pipelines.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="bg-gradient-to-br from-accent/5 to-accentDark/5 border-accent/20">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-accentDark">Total Applications</CardTitle>
                        <Users className="h-4 w-4 text-accentDark" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-accent">{candidates.length}</div>
                        <p className="text-xs text-accent mt-1">Found in pipeline</p>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-primary/5 to-primaryDark/5 border-primary/20">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-primaryDark">Top Candidate Score</CardTitle>
                        <Zap className="h-4 w-4 text-primaryDark" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">
                            {candidates.length > 0 ? `${Math.max(...candidates.map(c => c.matchScore))}%` : '0%'}
                        </div>
                        <p className="text-xs text-primaryDark mt-1 truncate">
                            {candidates.sort((a, b) => b.matchScore - a.matchScore)[0]?.name || 'N/A'}
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Shortlisted Talent</CardTitle>
                        <UserCheck className="h-4 w-4 text-purple-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{shortlisted.length}</div>
                        <p className="text-xs text-gray-500 mt-1 dark:text-gray-400 font-medium">Ready for AI Panel</p>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-primaryDark">Hiring Analytics</CardTitle>
                        <LineChart className="h-4 w-4 text-primaryDark" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">Healthy</div>
                        <p className="text-xs text-primaryDark mt-1">Time-to-hire down by 14%</p>
                    </CardContent>
                </Card>
            </div>

            {/* Simulated Activity Feed */}
            <Card>
                <CardHeader>
                    <CardTitle>AI Match Top Candidates</CardTitle>
                    <CardDescription>Highest scoring candidates automatically surfaced by SkillMatch AI</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4 relative overflow-hidden">
                        {candidates
                            .sort((a, b) => b.matchScore - a.matchScore)
                            .slice(0, 4)
                            .map((candidate, i) => (
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    key={i} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-lg transition-colors border border-gray-100 dark:border-gray-800"
                                >
                                    <div className="flex items-center gap-3 mb-2 sm:mb-0">
                                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                            {candidate.name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900 dark:text-gray-100">{candidate.name}</p>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">{candidate.role}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                                        <Badge variant="success" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 px-3 py-1 text-sm font-bold">
                                            {candidate.matchScore}% Match
                                        </Badge>
                                        <span className="text-sm text-gray-600 dark:text-gray-400 truncate max-w-[150px]">{candidate.status}</span>
                                    </div>
                                </motion.div>
                            ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
