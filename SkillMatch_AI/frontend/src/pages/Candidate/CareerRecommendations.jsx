import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { BookOpen, ExternalLink, Star, Clock, Target, Briefcase, Zap, TrendingUp, Info, Shield, Layers } from 'lucide-react';
import { motion } from 'framer-motion';

const recommendations = [
    {
        id: 1,
        title: "Node.js, Express, MongoDB Bootcamp",
        provider: "Udemy",
        level: "Intermediate",
        difficulty: "Med",
        impact: "+15% Match",
        image: "https://images.unsplash.com/photo-1593642532842-98d0fd14e002?q=80&w=800&auto=format&fit=crop",
        link: "https://www.udemy.com/course/nodejs-express-mongodb-bootcamp/",
        reason: "Critical for full-stack autonomy and backend architecture.",
        skills: ["Node.js", "Express", "NoSQL"],
        icon: <BookOpen size={20} />
    },
    {
        id: 2,
        title: "REST API Design and Development",
        provider: "Coursera",
        level: "Beginner",
        difficulty: "Low",
        impact: "+12% Match",
        image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=800&auto=format&fit=crop",
        link: "https://www.coursera.org/learn/api-design",
        reason: "Standardizes your approach to microservices communication.",
        skills: ["API Design", "JSON", "JWT"],
        icon: <Target size={20} />
    },
    {
        id: 3,
        title: "Docker for Beginners",
        provider: "Udemy",
        level: "Intermediate",
        difficulty: "High",
        impact: "+22% Match",
        image: "https://images.unsplash.com/photo-1605745341112-85968b193ef5?q=80&w=800&auto=format&fit=crop",
        link: "https://www.udemy.com/course/docker-mastery/",
        reason: "Required for modern cloud-native deployment workflows.",
        skills: ["Docker", "K8s", "CI/CD"],
        icon: <Clock size={20} />
    },
    {
        id: 4,
        title: "AWS Cloud Practitioner Essentials",
        provider: "AWS Training",
        level: "Advanced",
        difficulty: "High",
        impact: "+25% Match",
        image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800&auto=format&fit=crop",
        link: "https://aws.amazon.com/training/course-descriptions/cloud-practitioner-essentials/",
        reason: "Essential for understanding enterprise cloud infrastructure.",
        skills: ["AWS", "Cloud", "S3/EC2"],
        icon: <Layers size={20} />
    },
    {
        id: 5,
        title: "System Design Interview Prep",
        provider: "Educative",
        level: "Advanced",
        difficulty: "Expert",
        impact: "+30% Match",
        image: "https://images.unsplash.com/photo-1551288049-bbbda536639a?q=80&w=800&auto=format&fit=crop",
        link: "https://www.udemy.com/course/system-design-interview-prep/",
        reason: "The gold standard for scaling to millions of users.",
        skills: ["Scalability", "Sharding", "Cache"],
        icon: <TrendingUp size={20} />
    },
    {
        id: 6,
        title: "Kubernetes for Developers",
        provider: "Linux Foundation",
        level: "Advanced",
        difficulty: "High",
        impact: "+28% Match",
        image: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?q=80&w=800&auto=format&fit=crop",
        link: "https://training.linuxfoundation.org/training/kubernetes-for-developers/",
        reason: "Master the orchestration of complex microservices.",
        skills: ["K8s", "Helm", "Pods"],
        icon: <Shield size={20} />
    }
];

export const CareerRecommendations = () => {
    return (
        <div className="max-w-7xl mx-auto pb-20 px-4 sm:px-6 space-y-16">
            {/* Header / Stats Summary */}
            <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary to-accent rounded-[3rem] blur opacity-10 group-hover:opacity-20 transition duration-1000"></div>
                <div className="relative bg-white dark:bg-[#0f172a] p-8 md:p-12 rounded-[3rem] border border-gray-100 dark:border-gray-800 shadow-2xl overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                        <TrendingUp size={200} className="text-primary" />
                    </div>

                    <div className="max-w-2xl space-y-6">
                        <Badge className="bg-primary/10 text-primary px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest border-none">
                            Career Strategy ✨
                        </Badge>
                        <h1 className="text-5xl md:text-7xl font-black tracking-tight text-gray-900 dark:text-white leading-[0.9]">
                            Level Up <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Faster.</span>
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 text-lg leading-relaxed max-w-lg">
                            We've analyzed 500+ job descriptions in your niche. These courses will bridge your <span className="text-gray-900 dark:text-white font-bold underline decoration-primary/30">technical gaps</span> by 45%.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-12 pt-8 border-t border-gray-100 dark:border-gray-800">
                        {[
                            { label: 'Current Score', val: '68%', color: 'text-primary' },
                            { label: 'Market Demand', val: 'High', color: 'text-orange-500' },
                            { label: 'Skill Gaps', val: '4', color: 'text-blue-500' },
                            { label: 'Projected Match', val: '92%', color: 'text-emerald-500' }
                        ].map((stat, i) => (
                            <div key={i} className="space-y-1">
                                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{stat.label}</p>
                                <p className={`text-3xl font-black ${stat.color}`}>{stat.val}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recommendations Grid */}
            <div className="space-y-10">
                <div className="flex items-center justify-between px-4">
                    <h2 className="text-2xl font-black tracking-tighter text-gray-900 dark:text-white uppercase flex items-center gap-3">
                        <Zap className="text-primary fill-current" size={24} /> Recommended Path
                    </h2>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{recommendations.length} High Impact Courses</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {recommendations.map((rec, index) => (
                        <RecommendationCard key={rec.id} rec={rec} index={index} />
                    ))}
                </div>
            </div>

            {/* Secondary Section - Advanced */}
            <div className="p-12 bg-gray-900 rounded-[3rem] text-white flex flex-col md:flex-row items-center justify-between gap-10 shadow-2xl relative overflow-hidden group">
                <div className="absolute inset-0 bg-primary opacity-5 group-hover:opacity-10 transition-opacity"></div>
                <div className="space-y-4 relative z-10 text-center md:text-left">
                    <h3 className="text-3xl font-black">Ready for the Lead role?</h3>
                    <p className="text-gray-400 max-w-md">Our AI projects that you'll be ready for Senior/Lead roles after completing 2 of these modules.</p>
                </div>
                <Button className="h-16 px-10 bg-white text-black hover:bg-primary hover:text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-2xl relative z-10 transition-all active:scale-95">
                    View Advanced Path
                </Button>
            </div>
        </div>
    );
};

const RecommendationCard = ({ rec, index }) => (
    <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
    >
        <Card className="h-full flex flex-col overflow-hidden border-none shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] dark:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] bg-white dark:bg-[#111827] group rounded-[2.5rem] hover:-translate-y-4 transition-all duration-700">
            {/* Reliable Image Container */}
            <div className="relative h-64 overflow-hidden bg-gray-100 dark:bg-gray-800">
                <img
                    src={rec.image}
                    alt={rec.title}
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                    onLoad={(e) => {
                        e.target.classList.remove('opacity-0');
                    }}
                    onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                    }}
                />
                {/* Fallback Graphic */}
                <div className="absolute inset-0 hidden flex-col items-center justify-center bg-gradient-to-br from-[#1e293b] to-black p-8 text-center text-white/50">
                    <Briefcase size={40} className="mb-4 opacity-20" />
                    <p className="text-xs font-black uppercase tracking-widest">{rec.provider}</p>
                </div>

                {/* Overlays */}
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute top-6 left-6 flex items-center gap-2">
                    <div className="p-3 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl text-white shadow-2xl">
                        {rec.icon}
                    </div>
                </div>
                <div className="absolute top-6 right-6">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-full border border-white/10 text-[10px] font-black uppercase tracking-widest text-white">
                        <Star size={12} className="text-amber-400 fill-current" /> 4.9 Rating
                    </div>
                </div>

                <div className="absolute bottom-6 left-6 right-6">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary mb-1 drop-shadow-md">{rec.provider}</p>
                    <h3 className="text-2xl font-black text-white leading-none tracking-tighter drop-shadow-2xl line-clamp-2">
                        {rec.title}
                    </h3>
                </div>
            </div>

            <CardContent className="flex-1 flex flex-col p-8 space-y-8">
                {/* Impact Metric */}
                <div className="flex items-center justify-between pb-6 border-b border-gray-100 dark:border-gray-800">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                            <Zap size={20} className="fill-current" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Match Impact</p>
                            <p className="text-sm font-black text-emerald-500">{rec.impact}</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Difficulty</p>
                        <p className={`text-sm font-black ${rec.difficulty === 'Expert' || rec.difficulty === 'High' ? 'text-red-500' : 'text-primary'}`}>{rec.difficulty}</p>
                    </div>
                </div>

                {/* Insight */}
                <div className="relative p-6 rounded-3xl bg-gray-50 dark:bg-gray-800/20 border border-gray-100 dark:border-gray-800">
                    <div className="absolute -top-3 left-6 px-3 py-1 bg-white dark:bg-[#111827] border border-gray-100 dark:border-gray-800 rounded-lg text-[9px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                        <Info size={10} /> AI Analysis
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 italic leading-relaxed font-medium">
                        "{rec.reason}"
                    </p>
                </div>

                {/* Action */}
                <div className="pt-4 mt-auto">
                    <a href={rec.link} target="_blank" rel="noopener noreferrer" className="block w-full">
                        <Button className="w-full h-16 bg-gray-900 dark:bg-white text-white dark:text-black hover:bg-primary dark:hover:bg-primary hover:text-white rounded-2xl font-black uppercase tracking-[0.2em] text-xs transition-all duration-500 shadow-2xl hover:shadow-primary/40 group/btn">
                            Get Certified
                            <ExternalLink size={18} className="translate-x-1 -translate-y-1 opacity-50 group-hover:opacity-100 transition-all" />
                        </Button>
                    </a>
                </div>
            </CardContent>
        </Card>
    </motion.div>
);