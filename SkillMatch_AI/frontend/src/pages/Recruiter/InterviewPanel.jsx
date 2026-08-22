import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Progress } from '../../components/ui/Progress';
import { Button } from '../../components/ui/Button';
import { UserCheck, MessageSquare, Code, BrainCircuit, Play } from 'lucide-react';

export const InterviewPanel = () => {
    // Mock candidate data based on spec
    const candidate = {
        name: "John Smith",
        role: "Frontend Developer",
        scores: {
            technical: 82,
            communication: 78,
            logic: 85,
            overall: 81
        },
        verdict: "Strong Candidate",
        notes: [
            "Excellent understanding of React lifecycle",
            "Clear communication when explaining complex topics",
            "Slight hesitation during architectural design questions"
        ]
    };

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">AI Interview Evaluation</h1>
                    <p className="text-gray-500 dark:text-gray-400">Review detailed analytics from the candidate's automated interview session.</p>
                </div>
                <Button>
                    Finalize Decision
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Col: Candidate Summary */}
                <Card className="lg:col-span-1">
                    <CardHeader className="text-center pb-2">
                        <div className="mx-auto w-24 h-24 rounded-full bg-primary/10 flex flex-col items-center justify-center text-primary font-bold text-3xl mb-4 border-4 border-white dark:border-gray-900 shadow-sm relative">
                            {candidate.name.charAt(0)}
                            <div className="absolute -bottom-2 -right-2 bg-green-500 rounded-full p-1.5 ring-2 ring-white dark:ring-gray-900">
                                <UserCheck size={16} className="text-white" />
                            </div>
                        </div>
                        <CardTitle className="text-xl">{candidate.name}</CardTitle>
                        <p className="text-gray-500 dark:text-gray-400 font-medium">{candidate.role}</p>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-800 mb-6 text-center">
                            <span className="block text-xs uppercase tracking-wider text-gray-500 mb-1">AI Verdict</span>
                            <span className="font-bold text-lg text-green-600 dark:text-green-400">{candidate.verdict}</span>
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center text-sm border-b border-gray-100 dark:border-gray-800 pb-2">
                                <span className="text-gray-500">Interview Date</span>
                                <span className="font-medium text-gray-900 dark:text-gray-100">Nov 24, 2023</span>
                            </div>
                            <div className="flex justify-between items-center text-sm border-b border-gray-100 dark:border-gray-800 pb-2">
                                <span className="text-gray-500">Duration</span>
                                <span className="font-medium text-gray-900 dark:text-gray-100">45 mins</span>
                            </div>
                            <div className="flex justify-between items-center text-sm pb-2">
                                <span className="text-gray-500">Status</span>
                                <Badge variant="success">Completed</Badge>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Right Col: Detailed Scores */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Performance Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-8">

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Score Bars */}
                            <div className="space-y-6 lg:pr-8">
                                <div>
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="flex items-center text-gray-700 dark:text-gray-300 font-medium">
                                            <Code size={16} className="text-blue-500 mr-2" /> Technical Score
                                        </span>
                                        <span className="font-bold">{candidate.scores.technical}%</span>
                                    </div>
                                    <Progress value={candidate.scores.technical} className="h-2.5 bg-gray-100" indicatorclass="bg-blue-500" />
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="flex items-center text-gray-700 dark:text-gray-300 font-medium">
                                            <MessageSquare size={16} className="text-purple-500 mr-2" /> Communication
                                        </span>
                                        <span className="font-bold">{candidate.scores.communication}%</span>
                                    </div>
                                    <Progress value={candidate.scores.communication} className="h-2.5 bg-gray-100" indicatorclass="bg-purple-500" />
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="flex items-center text-gray-700 dark:text-gray-300 font-medium">
                                            <BrainCircuit size={16} className="text-amber-500 mr-2" /> Problem Logic
                                        </span>
                                        <span className="font-bold">{candidate.scores.logic}%</span>
                                    </div>
                                    <Progress value={candidate.scores.logic} className="h-2.5 bg-gray-100" indicatorclass="bg-amber-500" />
                                </div>
                            </div>

                            {/* Overall Score Circle Placeholder */}
                            <div className="flex flex-col items-center justify-center border-l border-gray-100 dark:border-gray-800 pl-0 md:pl-8">
                                <div className="text-center mb-4">Overall Match Index</div>
                                <div className="relative w-32 h-32 flex items-center justify-center rounded-full border-[12px] border-primary/20">
                                    <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                                        <circle cx="64" cy="64" r="52" fill="none" stroke="currentColor" strokeWidth="12" className="text-primary z-10" strokeDasharray="326" strokeDashoffset={326 - (326 * candidate.scores.overall) / 100} strokeLinecap="round" />
                                    </svg>
                                    <span className="text-3xl font-black text-gray-900 dark:text-white relative z-20">
                                        {candidate.scores.overall}%
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* AI Insights and Recording */}
                        <div className="pt-6 border-t border-gray-100 dark:border-gray-800 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-3">AI Engine Insights</h4>
                                <ul className="space-y-3">
                                    {candidate.notes.map((note, i) => (
                                        <li key={i} className="flex items-start text-sm text-gray-600 dark:text-gray-400">
                                            <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 mr-2 flex-shrink-0" />
                                            {note}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-3">Session Recording</h4>
                                <div className="aspect-video bg-gray-900 rounded-xl relative overflow-hidden group cursor-pointer border border-gray-800 shadow-sm">
                                    <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=500&q=80" alt="Video thumbnail" className="w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-opacity" />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="w-12 h-12 bg-primary/90 rounded-full flex items-center justify-center text-white backdrop-blur-sm group-hover:scale-110 transition-transform">
                                            <Play className="ml-1" fill="currentColor" />
                                        </div>
                                    </div>
                                    <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/60 backdrop-blur-md rounded text-xs text-white">45:12</div>
                                </div>
                            </div>
                        </div>

                    </CardContent>
                </Card>
            </div>
        </div>
    );
};
