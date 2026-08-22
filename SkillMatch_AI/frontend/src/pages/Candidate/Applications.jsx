import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/ui/Table';
import { Search, Briefcase, Calendar, CheckCircle, Clock, Loader2 } from 'lucide-react';
import { candidateService } from '../../services/candidateService';
import { useAuth } from '../../hooks/useAuth';

export const ApplicationsPage = () => {
    const { user } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');
    const [applications, setApplications] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const candidateId = user?.uid || user?.id;

    useEffect(() => {
        const fetchApps = async () => {
            if (!candidateId) return;
            setIsLoading(true);
            try {
                const data = await candidateService.getApplications(candidateId);
                setApplications(data || []);
            } catch (err) {
                console.error("Failed to load applications:", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchApps();
    }, [candidateId]);

    const filteredApps = (applications || []).filter(app =>
        (app.job_title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (app.company || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getStatusVariant = (status) => {
        if (status === 'Shortlisted' || status === 'Matched via AI') return 'success';
        if (status === 'Under Review' || status === 'Applied') return 'primary';
        if (status === 'Rejected') return 'destructive';
        return 'outline';
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">My Applications</h1>
                    <p className="text-gray-500 dark:text-gray-400">Track your job applications and interview statuses.</p>
                </div>
                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        placeholder="Search roles or companies..."
                        className="w-full pl-10 h-10 rounded-md border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            <Card>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                <TableHead>Role & Company</TableHead>
                                <TableHead>Applied Date</TableHead>
                                <TableHead>Match Score</TableHead>
                                <TableHead>Application Status</TableHead>
                                <TableHead>Last Updated</TableHead>
                                <TableHead>Requirements</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center py-12 text-gray-500">
                                        <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-primary" />
                                        Loading your applications...
                                    </TableCell>
                                </TableRow>
                            ) : filteredApps.length > 0 ? (
                                filteredApps.map((app) => (
                                    <TableRow key={app.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-primary font-bold">
                                                    {(app.company || 'C').charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-gray-900 dark:text-gray-100">{app.job_title || app.jobTitle}</div>
                                                    <div className="text-sm text-gray-500">{app.company}</div>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                                                <Calendar className="mr-2 h-4 w-4" />
                                                {app.applied_at ? new Date(app.applied_at).toLocaleDateString() : 'Recent'}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={app.match_score >= 80 ? 'success' : app.match_score >= 65 ? 'primary' : 'outline'} className="font-bold">
                                                {app.match_score ? `${app.match_score}%` : 'N/A'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={getStatusVariant(app.status)}>
                                                {app.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-sm text-gray-500">
                                            {app.updated_at ? new Date(app.updated_at).toLocaleDateString() : 'N/A'}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                {(app.required_skills || []).slice(0, 3).map((s, idx) => (
                                                    <span key={idx} className="text-[10px] px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                                                        {s}
                                                    </span>
                                                ))}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center py-12 text-gray-500">
                                        No applications found. Explore available job openings to apply!
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </Card>
        </div>
    );
};

