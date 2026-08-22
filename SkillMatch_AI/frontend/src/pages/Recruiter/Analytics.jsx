import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../../components/ui/Card';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, Legend
} from 'recharts';
import { TrendingUp, Users, Target, Activity, CheckCircle2, Star, Calendar } from 'lucide-react';

// --- MOCK DATA ---

const applicationTrendData = [
    { name: 'Mon', applications: 42 },
    { name: 'Tue', applications: 85 },
    { name: 'Wed', applications: 104 },
    { name: 'Thu', applications: 65 },
    { name: 'Fri', applications: 120 },
    { name: 'Sat', applications: 34 },
    { name: 'Sun', applications: 25 },
];

const matchScoreData = [
    { scoreRange: '0-20%', count: 120 },
    { scoreRange: '21-40%', count: 350 },
    { scoreRange: '41-60%', count: 680 },
    { scoreRange: '61-80%', count: 420 },
    { scoreRange: '81-100%', count: 154 },
];

const topSkillsData = [
    { name: 'React', count: 450 },
    { name: 'Python', count: 380 },
    { name: 'Node.js', count: 320 },
    { name: 'AWS', count: 280 },
    { name: 'TypeScript', count: 250 },
    { name: 'SQL', count: 210 },
];

const skillGapData = [
    { name: 'Docker', missingCount: 180 },
    { name: 'Kubernetes', missingCount: 150 },
    { name: 'GraphQL', missingCount: 120 },
    { name: 'System Design', missingCount: 95 },
    { name: 'CI/CD', missingCount: 80 },
];

const candidateStatusData = [
    { name: 'Applied', value: 840 },
    { name: 'AI Screened', value: 450 },
    { name: 'Shortlisted', value: 120 },
    { name: 'Interviewed', value: 45 },
    { name: 'Offered', value: 12 },
];

const recentActivity = [
    { id: 1, action: 'New job posted', details: 'Senior React Developer', time: '2 hours ago', icon: <Target className="w-4 h-4 text-blue-500" /> },
    { id: 2, action: 'Candidate shortlisted', details: 'Sarah Jenkins (94% Match)', time: '4 hours ago', icon: <CheckCircle2 className="w-4 h-4 text-green-500" /> },
    { id: 3, action: 'Interview scheduled', details: 'Michael Chang for QA Engineer', time: '5 hours ago', icon: <Calendar className="w-4 h-4 text-purple-500" /> },
    { id: 4, action: 'AI Screening completed', details: 'Batch of 50 applicants evaluated', time: '1 day ago', icon: <Activity className="w-4 h-4 text-orange-500" /> },
];

const COLORS = ['#3b82f6', '#8b5cf6', '#22C55E', '#eab308', '#ec4899'];
const FUNNEL_COLORS = ['#94a3b8', '#3b82f6', '#eab308', '#a855f7', '#22c55e'];

// --- COMPONENTS ---

export const Analytics = () => {
    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Recruitment Analytics Dashbaord</h1>
                <p className="text-gray-500 dark:text-gray-400">High-level insights into your hiring funnel and AI matching performance.</p>
            </div>

            {/* Top KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Average Match Score</p>
                                <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-2">76.4%</h3>
                                <div className="mt-2 flex items-center text-sm text-green-600 dark:text-green-400">
                                    <TrendingUp className="w-4 h-4 mr-1" /> +2.1% from last month
                                </div>
                            </div>
                            <div className="p-3 bg-primary/10 rounded-xl text-primary">
                                <Star className="w-6 h-6" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Applicants (30d)</p>
                                <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-2">1,467</h3>
                                <div className="mt-2 flex items-center text-sm text-green-600 dark:text-green-400">
                                    <TrendingUp className="w-4 h-4 mr-1" /> +14.5% vs previous period
                                </div>
                            </div>
                            <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500">
                                <Users className="w-6 h-6" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-shadow border-primary/20 bg-gradient-to-br from-white to-primary/5 dark:from-gray-900 dark:to-primary/10">
                    <CardContent className="p-6">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-primary">Top Performing Post</p>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white mt-1 leading-tight">Senior Frontend Developer</h3>
                                <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                    <span className="font-semibold text-gray-800 dark:text-gray-200">342</span> applications
                                </div>
                            </div>
                            <div className="p-3 bg-primary/20 rounded-xl text-primary">
                                <Target className="w-6 h-6" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Main Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* 1. Application Trend Chart */}
                <Card>
                    <CardHeader className="border-b border-gray-100 dark:border-gray-800 pb-4">
                        <CardTitle>Application Volume Trend</CardTitle>
                        <CardDescription>Number of applications received over the last 7 days</CardDescription>
                    </CardHeader>
                    <CardContent className="h-80 pt-6">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={applicationTrendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.1} />
                                <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: 'var(--tw-prose-body, white)' }}
                                />
                                <Area type="monotone" dataKey="applications" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorApps)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* 2. Match Score Distribution */}
                <Card>
                    <CardHeader className="border-b border-gray-100 dark:border-gray-800 pb-4">
                        <CardTitle>AI Match Score Distribution</CardTitle>
                        <CardDescription>Histogram of AI evaluated candidate scores</CardDescription>
                    </CardHeader>
                    <CardContent className="h-80 pt-6">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={matchScoreData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.1} />
                                <XAxis dataKey="scoreRange" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Bar dataKey="count" fill="#22C55E" radius={[4, 4, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* 3. Candidate Status Breakdown (Pie Chart) */}
                <Card>
                    <CardHeader className="border-b border-gray-100 dark:border-gray-800 pb-4">
                        <CardTitle>Hiring Funnel Status</CardTitle>
                        <CardDescription>Current stage of all active candidates</CardDescription>
                    </CardHeader>
                    <CardContent className="h-80 flex flex-col md:flex-row items-center justify-center p-6 gap-6">
                        <div className="flex-1 w-full h-full min-h-[250px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={candidateStatusData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={90}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {candidateStatusData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={FUNNEL_COLORS[index % FUNNEL_COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="flex flex-col gap-3 min-w-[150px]">
                            {candidateStatusData.map((entry, index) => (
                                <div key={entry.name} className="flex items-center justify-between text-sm">
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: FUNNEL_COLORS[index % FUNNEL_COLORS.length] }} />
                                        <span className="text-gray-600 dark:text-gray-300 font-medium">{entry.name}</span>
                                    </div>
                                    <span className="font-bold text-gray-900 dark:text-white ml-2">{entry.value}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* 4. Activity Feed */}
                <Card className="flex flex-col">
                    <CardHeader className="border-b border-gray-100 dark:border-gray-800 pb-4">
                        <CardTitle>Recent Activity</CardTitle>
                        <CardDescription>Latest actions taken across your job postings</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 p-6">
                        <div className="space-y-6">
                            {recentActivity.map((activity, i) => (
                                <div key={activity.id} className="flex gap-4 relative">
                                    {i !== recentActivity.length - 1 && (
                                        <div className="absolute left-4 top-8 bottom-[-24px] w-px bg-gray-200 dark:bg-gray-800" />
                                    )}
                                    <div className="relative z-10 w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 border-2 border-white dark:border-gray-900 flex items-center justify-center flex-shrink-0">
                                        {activity.icon}
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white">{activity.action}</h4>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">{activity.details}</p>
                                        <p className="text-xs text-gray-400 mt-1">{activity.time}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* 5. Top Skills Bar Chart */}
                <Card>
                    <CardHeader className="border-b border-gray-100 dark:border-gray-800 pb-4">
                        <CardTitle>Top Skills in Applicant Pool</CardTitle>
                        <CardDescription>Most frequent skills detected in processed resumes</CardDescription>
                    </CardHeader>
                    <CardContent className="h-80 pt-6">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={topSkillsData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#374151" opacity={0.1} />
                                <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                                <YAxis dataKey="name" type="category" width={80} tick={{ fill: '#374151', fontSize: 12, fontWeight: 500 }} className="dark:text-gray-300" axisLine={false} tickLine={false} />
                                <Tooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={24} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* 6. Missing Skills (Gap Insights) */}
                <Card>
                    <CardHeader className="border-b border-gray-100 dark:border-gray-800 pb-4">
                        <CardTitle className="text-amber-600 dark:text-amber-500">Skill Gap Insights</CardTitle>
                        <CardDescription>Most commonly missing skills compared to job reqs</CardDescription>
                    </CardHeader>
                    <CardContent className="h-80 pt-6">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={skillGapData} layout="vertical" margin={{ top: 5, right: 30, left: 60, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#374151" opacity={0.1} />
                                <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                                <YAxis dataKey="name" type="category" width={100} tick={{ fill: '#374151', fontSize: 12, fontWeight: 500 }} className="dark:text-gray-300" axisLine={false} tickLine={false} />
                                <Tooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Bar dataKey="missingCount" fill="#eab308" radius={[0, 4, 4, 0]} barSize={24} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

            </div>
        </div>
    );
};
