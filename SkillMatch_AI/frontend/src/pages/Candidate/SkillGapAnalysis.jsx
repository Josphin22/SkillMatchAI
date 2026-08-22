import { useResumeStore } from '../../store/resumeStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Progress } from '../../components/ui/Progress';
import { Target, BookOpen, ExternalLink, ShieldAlert, AlertTriangle, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export const SkillGapAnalysis = () => {
    const { parsedData, resumeScore, missingSkills } = useResumeStore();

    // Use real user data instead of mock data
    const targetRoles = [
        {
            title: "Your Target Role",
            matchScore: resumeScore,
            missingSkills: missingSkills || [],
            presentSkills: parsedData?.skills || [],
            improvements: parsedData?.suggestions || [],
            recommendedCourses: [
                { name: "SkillMatch AI Tailored Path", platform: "Career Recommendations", duration: "Ongoing" }
            ]
        }
    ];

    if (!parsedData) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center max-w-md mx-auto">
                <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
                    <ShieldAlert size={32} className="text-gray-400" />
                </div>
                <h2 className="text-2xl font-bold mb-2">No Resume Data Found</h2>
                <p className="text-gray-500 dark:text-gray-400 mb-6">
                    Upload your resume first so our AI can analyze your current skills and identify the gap to your dream job.
                </p>
                <Link to="/candidate/apply-companies">
                    <Button>Upload Resume</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-5xl mx-auto pb-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white uppercase leading-[0.8]">
                        Skill Gap <br /> <span className="text-primary italic">Analyzer</span>
                    </h1>
                    <p className="text-gray-500 mt-2">Discover what's holding you back from your next promotion.</p>
                </div>

                <div className="p-4 bg-white dark:bg-gray-900 rounded-2xl border-2 border-primary/20 flex items-center gap-4 shadow-sm">
                    <div className="text-right">
                        <p className="text-[10px] font-black uppercase text-gray-400">Current Standing</p>
                        <p className={`text-2xl font-black ${resumeScore < 50 ? 'text-red-500' : 'text-primary'}`}>
                            {resumeScore}%
                        </p>
                    </div>
                    <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin-slow flex items-center justify-center">
                        <Target size={20} className="text-primary" />
                    </div>
                </div>
            </div>

            {resumeScore < 50 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-8 rounded-[2.5rem] bg-rose-50 dark:bg-rose-900/10 border-2 border-rose-100 dark:border-rose-900/30 relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 p-6 opacity-10">
                        <AlertTriangle size={120} className="text-rose-500" />
                    </div>

                    <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center md:items-start">
                        <div className="w-20 h-20 bg-rose-500 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-rose-500/20 shrink-0">
                            <ShieldAlert size={40} />
                        </div>
                        <div className="space-y-4 text-center md:text-left">
                            <h2 className="text-2xl font-black text-rose-900 dark:text-rose-100 uppercase tracking-tight">Critical Skill Gap Detected</h2>
                            <p className="text-rose-700/80 dark:text-rose-300/80 font-medium">
                                Your profile is currently scoring <span className="font-black underline decoration-2 underline-offset-4">{resumeScore}%</span>.
                                Recruiters typically look for 70%+ to initiate an interview.
                            </p>

                            <div className="pt-4 space-y-3">
                                <p className="text-[10px] font-black uppercase tracking-widest text-rose-600">Primary Fixes Needed:</p>
                                <div className="flex flex-wrap justify-center md:justify-start gap-2">
                                    {(missingSkills && missingSkills.length > 0) ? missingSkills.slice(0, 5).map((skill, i) => (
                                        <Badge key={i} className="bg-white dark:bg-rose-950 text-rose-600 dark:text-rose-400 border-none px-4 py-2 rounded-xl font-bold shadow-sm">
                                            Add {skill}
                                        </Badge>
                                    )) : (
                                        <>
                                            <Badge className="bg-white text-rose-600 border-none px-4 py-2 rounded-xl font-bold">Industry Standard Tools</Badge>
                                            <Badge className="bg-white text-rose-600 border-none px-4 py-2 rounded-xl font-bold">Cloud Architectures</Badge>
                                        </>
                                    )}
                                </div>
                            </div>

                            <div className="pt-4">
                                <Link to="/candidate/recommendations">
                                    <Button className="bg-rose-600 hover:bg-rose-700 text-white rounded-2xl px-8 h-12 uppercase font-black tracking-widest text-xs shadow-lg shadow-rose-600/20 gap-2">
                                        <TrendingUp size={16} /> Close the Gap
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}

            <div className="grid md:grid-cols-2 gap-6">
                {targetRoles.map((role, idx) => (
                    <Card key={idx} className="flex flex-col">
                        <CardHeader>
                            <div className="flex items-center justify-between mb-2">
                                <Badge variant={role.matchScore > 80 ? 'success' : 'default'} className={role.matchScore <= 80 ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 border-none" : ""}>
                                    {role.matchScore}% Target Match
                                </Badge>
                                <Target size={20} className="text-gray-400" />
                            </div>
                            <CardTitle className="text-xl">{role.title}</CardTitle>
                            <div className="mt-4">
                                <div className="flex justify-between text-xs font-medium mb-1 text-gray-500 dark:text-gray-400">
                                    <span>Current Readiness</span>
                                    <span>{role.matchScore}%</span>
                                </div>
                                <Progress value={role.matchScore} className="h-2" />
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 space-y-6">

                            <div>
                                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-red-500" /> Missing Required Skills
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {(role.missingSkills && role.missingSkills.length > 0) ? role.missingSkills.map((skill, i) => (
                                        <Badge key={i} variant="outline" className="text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-900/10 font-bold">
                                            {skill}
                                        </Badge>
                                    )) : (
                                        <p className="text-sm text-gray-500 italic">No hard missing skills found. Great job!</p>
                                    )}
                                </div>
                            </div>

                            {(role.improvements && role.improvements.length > 0) && (
                                <div className="p-4 bg-orange-50 dark:bg-orange-900/10 rounded-2xl border border-orange-100 dark:border-orange-900/30">
                                    <h4 className="text-sm font-semibold text-orange-800 dark:text-orange-400 mb-3 flex items-center gap-2">
                                        <AlertTriangle size={16} /> AI Growth Suggestions
                                    </h4>
                                    <ul className="space-y-2">
                                        {role.improvements.map((insight, idx) => (
                                            <li key={idx} className="text-sm text-orange-700/80 dark:text-orange-300/80 flex items-start gap-2">
                                                <span className="mt-1 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-orange-400" />
                                                <span>{insight}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <div>
                                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-green-500" /> Present Match Skills
                                </h4>
                                <div className="flex flex-wrap gap-2 text-sm text-gray-500 dark:text-gray-400">
                                    {(role.presentSkills && role.presentSkills.length > 0) ? role.presentSkills.join(', ') : 'None detected.'}
                                </div>
                            </div>

                            <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                    <BookOpen size={16} /> AI Recommended Courses
                                </h4>
                                <div className="space-y-3">
                                    {role.recommendedCourses.map((course, i) => (
                                        <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer group">
                                            <div>
                                                <p className="font-medium text-sm text-gray-900 dark:text-white">{course.name}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{course.platform} • {course.duration}</p>
                                            </div>
                                            <ExternalLink size={16} className="text-gray-400 group-hover:text-primary" />
                                        </div>
                                    ))}
                                </div>
                            </div>

                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
};
