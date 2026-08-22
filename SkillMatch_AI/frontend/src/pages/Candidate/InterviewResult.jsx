import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Progress } from '../../components/ui/Progress';
import { Button } from '../../components/ui/Button';
import { Download, BrainCircuit, Code, MessageSquare, Eye } from 'lucide-react';
import { motion } from 'framer-motion';

export const InterviewResult = () => {
    // Mock Evaluation Results
    const results = {
        overall: 88,
        metrics: [
            { id: 1, label: "Technical Accuracy", score: 92, icon: <Code size={18} className="text-blue-500" /> },
            { id: 2, label: "Code Efficiency", score: 85, icon: <BrainCircuit size={18} className="text-purple-500" /> },
            { id: 3, label: "Communication", score: 80, icon: <MessageSquare size={18} className="text-green-500" /> },
            { id: 4, label: "Eye Focus / Integrity", score: 95, icon: <Eye size={18} className="text-amber-500" /> },
        ],
        strengths: ["Excellent algorithmic understanding", "Clean, modular code structure"],
        weaknesses: ["Could explain thought process more vocally while typing", "Missed one edge case in Question 2"]
    };

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-gray-200 dark:border-gray-800 pb-6">
                <div>
                    <Badge variant="success" className="mb-3">Evaluation Complete</Badge>
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Interview Performance Summary</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Senior Frontend Engineer Role • Taken on Oct 25, 2023</p>
                </div>
                <Button variant="outline" className="gap-2">
                    <Download size={16} /> Download Full Report
                </Button>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Overall Score Card */}
                <Card className="lg:col-span-1 flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-900/50">
                    <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-6">Overall AI Rating</h3>
                    <div className="relative w-40 h-40 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" className="text-gray-200 dark:text-gray-800" />
                            <motion.circle
                                cx="50" cy="50" r="45"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="8"
                                strokeDasharray="283"
                                initial={{ strokeDashoffset: 283 }}
                                animate={{ strokeDashoffset: 283 - (283 * results.overall) / 100 }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                                className="text-primary"
                                strokeLinecap="round"
                            />
                        </svg>
                        <div className="absolute flex flex-col items-center justify-center">
                            <span className="text-4xl font-extrabold text-gray-900 dark:text-white">{results.overall}</span>
                            <span className="text-xs text-gray-500 font-medium">/ 100</span>
                        </div>
                    </div>
                    <Badge className="mt-8 bg-primary/10 text-primary border-primary/20 text-sm py-1 font-medium">Highly Recommended</Badge>
                </Card>

                {/* Specific Metrics */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Detailed Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {results.metrics.map((metric) => (
                            <div key={metric.id}>
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
                                        {metric.icon} {metric.label}
                                    </div>
                                    <span className="text-sm font-bold">{metric.score}%</span>
                                </div>
                                <Progress value={metric.score} className="h-2" />
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* AI Feedback */}
                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle>AI Evaluator Notes</CardTitle>
                    </CardHeader>
                    <CardContent className="grid md:grid-cols-2 gap-8">
                        <div>
                            <h4 className="flex items-center gap-2 text-sm font-semibold text-green-700 dark:text-green-400 mb-4 bg-green-50 dark:bg-green-900/10 px-3 py-2 rounded border border-green-100 dark:border-green-900/20">
                                <span className="text-lg">+</span> Key Strengths
                            </h4>
                            <ul className="space-y-3">
                                {results.strengths.map((s, i) => (
                                    <li key={i} className="flex gap-3 text-sm text-gray-600 dark:text-gray-300">
                                        <CheckCircle2 size={16} className="text-green-500 shrink-0 mt-0.5" />
                                        <span>{s}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h4 className="flex items-center gap-2 text-sm font-semibold text-red-700 dark:text-red-400 mb-4 bg-red-50 dark:bg-red-900/10 px-3 py-2 rounded border border-red-100 dark:border-red-900/20">
                                <span className="text-lg">-</span> Areas for Improvement
                            </h4>
                            <ul className="space-y-3">
                                {results.weaknesses.map((w, i) => (
                                    <li key={i} className="flex gap-3 text-sm text-gray-600 dark:text-gray-300">
                                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0 mt-2" />
                                        <span>{w}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

// Simple import for the icons used above
import { CheckCircle2 } from 'lucide-react';
