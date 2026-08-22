import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import { notify } from '../../utils/notifications';
import { motion } from 'framer-motion';
import { useInterviewEligibility } from '../../hooks/useInterviewEligibility';
import { ShieldAlert, BookOpen, FileUp, BarChart } from 'lucide-react';

const mockQuestions = [
    {
        id: 1,
        question: "What is a REST API?",
        options: [
            "A protocol for sending emails",
            "An architectural style for designing networked applications",
            "A database management system",
            "A frontend framework"
        ],
        correct: 1
    },
    {
        id: 2,
        question: "Which hook is used to perform side effects in a functional React component?",
        options: ["useState", "useEffect", "useContext", "useReducer"],
        correct: 1
    },
    {
        id: 3,
        question: "In Python, what is the purpose of the 'self' keyword within a class?",
        options: [
            "To declare a private variable",
            "To reference the class name itself",
            "To represent the instance of the class",
            "To initialize the superclass"
        ],
        correct: 2
    }
];

export const AIInterview = () => {
    const navigate = useNavigate();
    const { eligible, resumeScore, requiredScore } = useInterviewEligibility();
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [score, setScore] = useState(0);
    const [isFinished, setIsFinished] = useState(false);
    const [timeLeft, setTimeLeft] = useState(30);

    if (!eligible) {
        return (
            <div className="max-w-2xl mx-auto mt-10 space-y-6">
                <Card className="border-accent/20 bg-accent/5 overflow-hidden">
                    <div className="h-2 bg-accent opacity-20" />
                    <CardHeader className="text-center pt-8">
                        <div className="flex justify-center mb-4">
                            <div className="p-4 bg-accent/10 rounded-full">
                                <ShieldAlert size={48} className="text-accent" />
                            </div>
                        </div>
                        <CardTitle className="text-3xl font-black text-gray-900 dark:text-white">AI Interview Locked</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6 text-center pb-8">
                        <div className="flex justify-center gap-8">
                            <div className="text-center">
                                <p className="text-sm text-gray-500 uppercase tracking-wider mb-1">Your Score</p>
                                <p className={`text-4xl font-black ${resumeScore < requiredScore ? 'text-red-500' : 'text-primary'}`}>{resumeScore}%</p>
                            </div>
                            <div className="w-px bg-gray-200 dark:bg-gray-800" />
                            <div className="text-center">
                                <p className="text-sm text-gray-500 uppercase tracking-wider mb-1">Required</p>
                                <p className="text-4xl font-black text-gray-900 dark:text-white">{requiredScore}%</p>
                            </div>
                        </div>

                        <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto leading-relaxed">
                            Your AI profile needs a boost! To maintain high placement standards, you must achieve at least <span className="font-bold text-gray-900 dark:text-white">{requiredScore}%</span> on your resume analysis to unlock this interview.
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
                            <Button variant="outline" className="gap-2" onClick={() => navigate('/candidate/resume')}>
                                <FileUp size={18} /> Upload New Resume
                            </Button>
                            <Button variant="outline" className="gap-2" onClick={() => navigate('/candidate/skill-gap')}>
                                <BarChart size={18} /> View Skill Gap
                            </Button>
                            <Button className="sm:col-span-2 gap-2" variant="accent" onClick={() => navigate('/candidate/recommendations')}>
                                <BookOpen size={18} /> Improve Skills & Profile
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Timer effect
    useEffect(() => {
        if (!isFinished) {
            if (timeLeft === 0) {
                handleNextQuestion();
            }
            const timer = setInterval(() => {
                setTimeLeft(prev => prev - 1);
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [timeLeft, isFinished]);

    const handleSelect = (index) => {
        setSelectedAnswer(index);
    };

    const handleNextQuestion = () => {
        if (selectedAnswer === mockQuestions[currentQuestion].correct) {
            setScore(prev => prev + 1);
        }

        if (currentQuestion < mockQuestions.length - 1) {
            setCurrentQuestion(prev => prev + 1);
            setSelectedAnswer(null);
            setTimeLeft(30);
        } else {
            setIsFinished(true);
            notify.success("Interview completed! Generating results...");
            // Optionally, update an interviewStore here.
        }
    };

    const percentage = Math.round((score / mockQuestions.length) * 100);

    if (isFinished) {
        return (
            <div className="max-w-2xl mx-auto mt-10 space-y-6 text-center">
                <Card className="border-primary/20 bg-primary/5">
                    <CardHeader>
                        <CardTitle className="text-2xl text-primary">Interview Completed</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="text-6xl font-black text-gray-900 dark:text-white mb-2">
                            {percentage}%
                        </div>
                        <p className="text-gray-600 dark:text-gray-300">
                            You answered {score} out of {mockQuestions.length} questions correctly.
                        </p>

                        <div className="pt-6 flex flex-col sm:flex-row justify-center gap-4">
                            <Button onClick={() => navigate('/candidate/certificates')}>
                                Generate Certificate
                            </Button>
                            <Button variant="outline" onClick={() => navigate('/candidate/dashboard')}>
                                Back to Dashboard
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const question = mockQuestions[currentQuestion];

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex justify-between items-end border-b pb-4 dark:border-gray-800">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">AI Technical Interview</h1>
                    <p className="text-gray-500 dark:text-gray-400">Question {currentQuestion + 1} of {mockQuestions.length}</p>
                </div>
                <div className={`text-xl font-bold ${timeLeft < 10 ? 'text-red-500 animate-pulse' : 'text-primary'}`}>
                    00:{timeLeft.toString().padStart(2, '0')}
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="text-lg leading-relaxed">{question.question}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {question.options.map((option, index) => (
                        <motion.button
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                            key={index}
                            onClick={() => handleSelect(index)}
                            className={`w-full text-left px-5 py-4 rounded-xl border transition-all ${selectedAnswer === index
                                ? 'border-primary bg-primary/10 text-primary font-medium'
                                : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-primary/50 text-gray-700 dark:text-gray-300'
                                }`}
                        >
                            <span className="font-bold mr-3 text-gray-400">
                                {String.fromCharCode(65 + index)}.
                            </span>
                            {option}
                        </motion.button>
                    ))}

                    <div className="flex justify-end pt-6 mt-4 border-t border-gray-100 dark:border-gray-800">
                        <Button
                            onClick={handleNextQuestion}
                            disabled={selectedAnswer === null}
                            className="px-8"
                        >
                            {currentQuestion === mockQuestions.length - 1 ? 'Finish Interview' : 'Next Question'}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
