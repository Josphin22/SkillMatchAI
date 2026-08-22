import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Users, Activity, ShieldAlert, TrendingUp } from 'lucide-react';
import {
    LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, Legend
} from 'recharts';

export const AdminDashboard = () => {
    // Mock Analytics Data
    const hiringFunnelData = [
        { name: 'Sourced', candidates: 4000, aiScreened: 3800 },
        { name: 'Applied', candidates: 3000, aiScreened: 2900 },
        { name: 'Screened', candidates: 1500, aiScreened: 1500 },
        { name: 'Interviewed', candidates: 800, aiScreened: 800 },
        { name: 'Offered', candidates: 200, aiScreened: 195 },
    ];

    const biasData = [
        { name: 'Q1', male: 60, female: 35, other: 5 },
        { name: 'Q2', male: 55, female: 40, other: 5 },
        { name: 'Q3', male: 52, female: 43, other: 5 },
        { name: 'Q4', male: 50, female: 45, other: 5 },
    ];

    const performanceData = [
        { month: 'Jan', timeToHire: 45, aiTimeToHire: 12 },
        { month: 'Feb', timeToHire: 42, aiTimeToHire: 11 },
        { month: 'Mar', timeToHire: 40, aiTimeToHire: 10 },
        { month: 'Apr', timeToHire: 38, aiTimeToHire: 8 },
        { month: 'May', timeToHire: 35, aiTimeToHire: 7 },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">System Analytics</h1>
                <p className="text-gray-500 dark:text-gray-400">High-level metrics on AI performance, bias mitigation, and hiring efficiency.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Matches Made</CardTitle>
                        <Users className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">12,543</div>
                        <p className="text-xs text-green-500 mt-1">+14% month over month</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">AI Accuracy Rate</CardTitle>
                        <Activity className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">96.8%</div>
                        <p className="text-xs text-gray-500 mt-1">Based on recruiter feedback</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg Time to Hire</CardTitle>
                        <TrendingUp className="h-4 w-4 text-purple-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">8 Days</div>
                        <p className="text-xs text-green-500 mt-1">Down from 45 days</p>
                    </CardContent>
                </Card>
                <Card className="border-amber-200 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-900/10">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-amber-800 dark:text-amber-500">Fraud Attempts Blocked</CardTitle>
                        <ShieldAlert className="h-4 w-4 text-amber-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-amber-900 dark:text-amber-400">421</div>
                        <p className="text-xs text-amber-700/70 mt-1">Fake resumes/certs detected</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Hiring Funnel Efficiency */}
                <Card>
                    <CardHeader>
                        <CardTitle>Hiring Funnel Volume</CardTitle>
                        <Badge variant="outline" className="w-fit mt-1">AI vs Traditional Volume</Badge>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={hiringFunnelData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorCandidates" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#94a3b8" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorAi" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                <YAxis axisLine={false} tickLine={false} />
                                <Tooltip />
                                <Legend />
                                <Area type="monotone" dataKey="candidates" stroke="#94a3b8" fillOpacity={1} fill="url(#colorCandidates)" name="Total Volume" />
                                <Area type="monotone" dataKey="aiScreened" stroke="#3b82f6" fillOpacity={1} fill="url(#colorAi)" name="AI Processed" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Time to Hire Transformation */}
                <Card>
                    <CardHeader>
                        <CardTitle>Time-to-Hire Optimization</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={performanceData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                                <YAxis axisLine={false} tickLine={false} />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="timeToHire" stroke="#94a3b8" strokeWidth={2} dot={{ r: 4 }} name="Traditional (Days)" />
                                <Line type="monotone" dataKey="aiTimeToHire" stroke="#10b981" strokeWidth={3} dot={{ r: 6 }} name="AI-Assisted (Days)" />
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Bias Mitigation Dashboard */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Diversity & Bias Mitigation Trending</CardTitle>
                        <p className="text-sm text-gray-500">AI-driven hiring naturally normalizing gender ratios through blind screening.</p>
                    </CardHeader>
                    <CardContent className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={biasData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                <YAxis axisLine={false} tickLine={false} />
                                <Tooltip cursor={{ fill: 'transparent' }} />
                                <Legend />
                                <Bar dataKey="male" stackId="a" fill="#60a5fa" name="% Male Hires" radius={[0, 0, 4, 4]} />
                                <Bar dataKey="female" stackId="a" fill="#c084fc" name="% Female Hires" />
                                <Bar dataKey="other" stackId="a" fill="#34d399" name="% Other / Undisclosed" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};
