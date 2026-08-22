import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Video, Mic, Camera, AlertTriangle, MonitorPlay } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const AIInterviewLobby = () => {
    const navigate = useNavigate();
    const [hardwareChecked, setHardwareChecked] = useState(false);
    const [isChecking, setIsChecking] = useState(false);

    const runChecks = () => {
        setIsChecking(true);
        // Simulate hardware API checks
        setTimeout(() => {
            setIsChecking(false);
            setHardwareChecked(true);
        }, 2000);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-4">
                    <Video size={32} />
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">AI Technical Interview</h1>
                <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto mt-2">
                    You are about to start an autonomous technical interview. The AI will evaluate your coding skills, problem-solving approach, and communication in real-time.
                </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>System Requirements</CardTitle>
                        <CardDescription>Ensure your environment is ready</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between p-3 border border-gray-100 dark:border-gray-800 rounded-lg">
                            <div className="flex items-center gap-3">
                                <Camera className="text-gray-400" />
                                <span className="font-medium">Webcam</span>
                            </div>
                            {hardwareChecked ? <Badge variant="success">Ready</Badge> : <Badge variant="outline">Unchecked</Badge>}
                        </div>
                        <div className="flex items-center justify-between p-3 border border-gray-100 dark:border-gray-800 rounded-lg">
                            <div className="flex items-center gap-3">
                                <Mic className="text-gray-400" />
                                <span className="font-medium">Microphone</span>
                            </div>
                            {hardwareChecked ? <Badge variant="success">Ready</Badge> : <Badge variant="outline">Unchecked</Badge>}
                        </div>
                        <div className="flex items-center justify-between p-3 border border-gray-100 dark:border-gray-800 rounded-lg">
                            <div className="flex items-center gap-3">
                                <MonitorPlay className="text-gray-400" />
                                <span className="font-medium">Screen Sharing</span>
                            </div>
                            {hardwareChecked ? <Badge variant="success">Ready</Badge> : <Badge variant="outline">Unchecked</Badge>}
                        </div>

                        <Button
                            variant="outline"
                            className="w-full mt-4"
                            onClick={runChecks}
                            disabled={isChecking || hardwareChecked}
                        >
                            {isChecking ? "Testing hardware..." : hardwareChecked ? "Hardware verified" : "Run System Check"}
                        </Button>
                    </CardContent>
                </Card>

                <Card className="flex flex-col">
                    <CardHeader>
                        <CardTitle>Interview Rules</CardTitle>
                        <CardDescription>Please read carefully</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 space-y-4 text-sm text-gray-600 dark:text-gray-300">
                        <ul className="space-y-3 list-disc pl-5">
                            <li>Find a quiet place with good lighting.</li>
                            <li>Your webcam and microphone must remain on.</li>
                            <li>The AI tracks eye movement to ensure focus.</li>
                            <li>Screen sharing of the coding environment is required.</li>
                            <li>You have 45 minutes to complete 3 challenges.</li>
                        </ul>

                        <div className="mt-auto pt-6">
                            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-900/10 p-3 rounded-lg border border-amber-200 dark:border-amber-900/30 text-xs mb-4">
                                <AlertTriangle size={16} className="shrink-0" />
                                <p>Navigating away from the interview tab will result in automatic disqualification.</p>
                            </div>
                            <Button
                                className="w-full h-12 text-lg font-medium"
                                disabled={!hardwareChecked}
                                onClick={() => navigate('/candidate/interview/evalroom')} // Just redirecting to the evaluation room
                            >
                                Start Interview Now
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};
