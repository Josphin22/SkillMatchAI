import { useCandidateStore } from '../../store/candidateStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Video, Trash2, Calendar, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export const ShortlistedCandidates = () => {
    const { shortlisted, removeFromShortlist, updateInterviewStatus } = useCandidateStore();

    const handleRemove = (id, name) => {
        removeFromShortlist(id);
        toast.error(`${name} removed from shortlist`);
    };

    const handleSchedule = (id) => {
        updateInterviewStatus(id, 'Scheduled');
        toast.success(`Interview invitation sent!`);
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div>
                <h1 className="text-2xl font-black tracking-tight text-gray-900 dark:text-white uppercase text-primary">Shortlisted Talent</h1>
                <p className="text-gray-500 dark:text-gray-400">High-potential candidates selected for objective AI evaluation.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {shortlisted.map((candidate) => (
                    <Card key={candidate.id} className="group hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300 border-gray-100 dark:border-gray-800 overflow-hidden relative">
                        {/* Background Accent */}
                        <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-10 blur-2xl ${candidate.interviewStatus === 'Scheduled' ? 'bg-primary' : 'bg-accent'}`} />

                        <CardHeader className="pb-4 border-b border-gray-100 dark:border-gray-800 relative">
                            <div className="flex justify-between items-start">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center text-primary font-black text-xl border border-primary/10 group-hover:scale-110 transition-transform">
                                        {candidate.name.charAt(0)}
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg font-bold">{candidate.name}</CardTitle>
                                        <CardDescription className="text-xs font-medium text-gray-400">{candidate.appliedRole}</CardDescription>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <Badge variant="success" className="bg-primary/10 text-primary border-primary/20 text-[10px] font-black uppercase tracking-tight">
                                        {candidate.matchScore}% AI Match
                                    </Badge>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="pt-6 space-y-6 relative">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50">
                                    <span className="text-[10px] text-gray-400 uppercase font-bold tracking-widest block mb-1">Status</span>
                                    <div className={`flex items-center text-xs font-black ${candidate.interviewStatus === 'Scheduled' ? 'text-primary' : 'text-accent'}`}>
                                        {candidate.interviewStatus === 'Scheduled' ? <CheckCircle2 size={14} className="mr-1.5" /> : <Calendar size={14} className="mr-1.5" />}
                                        {candidate.interviewStatus || 'Pending'}
                                    </div>
                                </div>
                                <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50">
                                    <span className="text-[10px] text-gray-400 uppercase font-bold tracking-widest block mb-1">Score</span>
                                    <span className="text-xs font-black text-gray-700 dark:text-gray-200">{candidate.resumeScore}% Baseline</span>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <span className="text-[10px] text-gray-400 uppercase font-black tracking-widest block">Top Competencies</span>
                                <div className="flex flex-wrap gap-1.5">
                                    {candidate.skills.slice(0, 4).map(skill => (
                                        <Badge key={skill} variant="secondary" className="text-[10px] py-0.5 px-2 bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 shadow-sm text-gray-600 dark:text-gray-400">
                                            {skill}
                                        </Badge>
                                    ))}
                                </div>
                            </div>

                            <div className="flex gap-2 pt-2">
                                <Button
                                    className="flex-1 rounded-xl font-bold gap-2 h-10 btn-primary shadow-lg shadow-primary/20"
                                    onClick={() => handleSchedule(candidate.id)}
                                    disabled={candidate.interviewStatus === 'Scheduled'}
                                >
                                    {candidate.interviewStatus === 'Scheduled' ? <Video size={16} /> : <Calendar size={16} />}
                                    {candidate.interviewStatus === 'Scheduled' ? 'AI Panel Ready' : 'Schedule AI'}
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-10 w-10 p-0 rounded-xl border-gray-100 dark:border-gray-800 hover:bg-red-50 hover:text-red-500 transition-colors"
                                    onClick={() => handleRemove(candidate.id, candidate.name)}
                                >
                                    <Trash2 size={18} />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}

                {shortlisted.length === 0 && (
                    <div className="col-span-full text-center py-20 bg-gray-50/50 dark:bg-gray-800/30 rounded-3xl border-2 border-dashed border-gray-100 dark:border-gray-800">
                        <div className="w-16 h-16 bg-white dark:bg-gray-900 rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-4 border border-gray-100 dark:border-gray-800">
                            <AlertCircle size={32} className="text-gray-300" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Empty Shortlist</h3>
                        <p className="text-gray-500 dark:text-gray-400 max-w-xs mx-auto text-sm mt-1">Visit the <span className="font-bold text-primary">Candidate Pipeline</span> to add potential talent to your shortlist.</p>
                    </div>
                )}
            </div>
        </div>
    );
};
